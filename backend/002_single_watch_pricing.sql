-- V11: genuine 25% reduction from the previous builder base price of $99.
-- Each checkout is for one watch only. Existing orders/links must be empty
-- before applying this migration, because old amounts are not valid for new orders.
begin;
do $$
begin
 if exists(select 1 from public.von_orders) or exists(select 1 from von_private.payment_links) then
  raise exception 'Existing order or payment link records require a migration plan';
 end if;
end $$;
alter table public.von_store_settings alter column max_items set default 1;
alter table public.von_store_settings drop constraint von_store_settings_max_items_check;
update public.von_store_settings set max_items=1 where id;
alter table public.von_store_settings add constraint von_store_settings_max_items_check check(max_items=1);
alter table von_private.payment_links drop constraint payment_links_amount_cents_check;
alter table von_private.payment_links add constraint payment_links_amount_cents_check check(amount_cents in (7425,14325,15325));
alter table public.von_orders drop constraint von_orders_total_cents_check;
alter table public.von_orders add constraint von_orders_total_cents_check check(total_cents in (7425,14325,15325));
alter table public.von_orders add constraint von_orders_one_watch_check check(jsonb_array_length(items)=1 and (items->0->>'qty') is not distinct from '1');
create or replace function von_private.create_order(p_items jsonb,p_shipping jsonb,p_method text,p_terms text,p_request uuid)
returns public.von_orders language plpgsql security definer set search_path='' as $$
declare
 cfg public.von_store_settings%rowtype; result public.von_orders%rowtype;
 item jsonb; clean_items jsonb:='[]'::jsonb; n integer:=0; price integer;
 amount integer:=0; q integer; method_url text; address jsonb; email text;
begin
 if not von_private.google_user() then raise exception 'Google sign-in required'; end if;
 select * into cfg from public.von_store_settings where id;
 if not cfg.checkout_enabled then raise exception 'Checkout is not open'; end if;
 if p_terms is null or p_terms<>cfg.terms_version then raise exception 'Review the current terms'; end if;
 if p_request is null then raise exception 'Order request identifier required'; end if;
 perform pg_advisory_xact_lock(hashtextextended(auth.uid()::text,0));
 select * into result from public.von_orders where user_id=auth.uid() and client_request=p_request;
 if found then return result; end if;
 if (select count(*) from public.von_orders where user_id=auth.uid() and status='awaiting_payment' and created_at>now()-interval '1 day')>=5 then raise exception 'Complete an existing order before starting another'; end if;
 if p_items is null or jsonb_typeof(p_items)<>'array' or jsonb_array_length(p_items)<1 or jsonb_array_length(p_items)>cfg.max_items then raise exception 'Invalid item list'; end if;
 for item in select value from jsonb_array_elements(p_items) loop
   if jsonb_typeof(item)<>'object' or item->>'base' is null or item->>'base' not in ('95-black','95-white','95-red','95-solid-red','late-black','late-white','late-blue','dragon','japan','dept-black','dept-white','anonymous') or item->>'bezel' is null or item->>'bezel' not in ('resin','pave','thorn','spike','halo','heart','cross') or item->>'metal' is null or item->>'metal' not in ('silver','gold','rose') or coalesce(item->>'qty','') <> '1' then raise exception 'Invalid watch configuration'; end if;
   q:=(item->>'qty')::integer; n:=n+q;
   price:=7425+case item->>'bezel' when 'resin' then 0 when 'pave' then 6900 when 'thorn' then 6900 else 7900 end;
   amount:=amount+price*q;
   clean_items:=clean_items||jsonb_build_array(jsonb_build_object('base',item->>'base','bezel',item->>'bezel','metal',case when item->>'bezel'='resin' then 'silver' else item->>'metal' end,'qty',q,'unit_cents',price));
 end loop;
 if n<>1 then raise exception 'One watch per checkout'; end if;
 if p_shipping is null or jsonb_typeof(p_shipping)<>'object' then raise exception 'Shipping address required'; end if;
 address:=jsonb_build_object(
  'name',trim(coalesce(p_shipping->>'name','')),'street',trim(coalesce(p_shipping->>'street','')),
  'unit',trim(coalesce(p_shipping->>'unit','')),'city',trim(coalesce(p_shipping->>'city','')),
  'state',upper(trim(coalesce(p_shipping->>'state',''))),'zip',trim(coalesce(p_shipping->>'zip','')),'country','US');
 if p_shipping->>'country' is distinct from 'US' or length(address->>'name') not between 2 and 100 or length(address->>'street') not between 3 and 160 or length(address->>'unit')>40 or length(address->>'city') not between 2 and 100 or (address->>'zip') !~ '^[0-9]{5}(-[0-9]{4})?$' or address->>'state' not in ('AL','AK','AZ','AR','CA','CO','CT','DE','DC','FL','GA','HI','ID','IL','IN','IA','KS','KY','LA','ME','MD','MA','MI','MN','MS','MO','MT','NE','NV','NH','NJ','NM','NY','NC','ND','OH','OK','OR','PA','RI','SC','SD','TN','TX','UT','VT','VA','WA','WV','WI','WY') then raise exception 'Enter a valid US shipping address'; end if;
 select l.url into method_url from von_private.payment_links l where l.amount_cents=amount and l.method=p_method and l.active;
 if method_url is null then raise exception 'No approved payment link for this amount. Contact support before paying.'; end if;
 select u.email into email from auth.users u where u.id=auth.uid();
 insert into public.von_orders(user_id,customer_email,client_request,items,total_cents,shipping,payment_method,payment_url,terms_version)
 values(auth.uid(),email,p_request,clean_items,amount,address,p_method,method_url,p_terms) returning * into result;
 return result;
end $$;

commit;
