-- VON Watch Orders. Apply to a dedicated Supabase project.
-- No owner email, personal data, merchant secrets, or enabled checkout in source.
begin;
create schema if not exists von_private;
revoke all on schema von_private from public, anon, authenticated;
grant usage on schema von_private to authenticated;

create table von_private.sellers (
 email text primary key check(email=lower(email))
);
alter table von_private.sellers enable row level security;
create table public.von_store_settings (
 id boolean primary key default true check(id),
 checkout_enabled boolean not null default false,
 terms_version text not null default 'draft-2026-12-27',
 delivery_policy text not null default 'United States only. Dispatch timing and final shipping policy pending confirmation.',
 return_policy text not null default 'Return and cancellation policy pending seller confirmation.',
 privacy_policy text not null default 'Order records and payment proof are accessible only to their purchaser and authorized seller.',
 max_items integer not null default 5 check(max_items between 1 and 5)
);
alter table public.von_store_settings enable row level security;
insert into public.von_store_settings(id) values(true);
revoke all on public.von_store_settings from public,anon,authenticated;
grant select on public.von_store_settings to anon,authenticated;
create policy von_public_settings on public.von_store_settings for select to anon,authenticated using(true);

create table von_private.payment_links (
 amount_cents integer not null check(amount_cents between 9900 and 89000),
 method text not null check(method in ('merchant_card','merchant_cashapp','merchant_wallet','zelle')),
 url text not null check(url ~ '^https://[a-zA-Z0-9.-]+(/|$)' and length(url)<=1500),
 active boolean not null default false,
 primary key(amount_cents,method)
);
alter table von_private.payment_links enable row level security;
create table public.von_orders (
 id uuid primary key default gen_random_uuid(),
 reference text not null unique default ('VON-'||upper(substr(replace(gen_random_uuid()::text,'-',''),1,12))),
 user_id uuid not null references auth.users(id) on delete restrict,
 customer_email text not null,
 client_request uuid not null,
 items jsonb not null check(jsonb_typeof(items)='array'),
 total_cents integer not null check(total_cents between 9900 and 89000),
 shipping jsonb not null check(jsonb_typeof(shipping)='object'),
 payment_method text not null,
 payment_url text not null,
 proof_path text,
 provider_reference text unique,
 verified_amount_cents integer,
 status text not null default 'awaiting_payment' check(status in ('awaiting_payment','payment_review','payment_confirmed','processing','shipped','delivered','cancelled','refunded')),
 carrier text check(carrier in ('usps','ups','fedex','dhl')),
 tracking_code text check(tracking_code ~ '^[A-Za-z0-9-]{5,50}$'),
 terms_version text not null,
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now(),
 unique(user_id,client_request),
 check(status not in ('payment_confirmed','processing','shipped','delivered') or (verified_amount_cents=total_cents and provider_reference is not null)),
 check(status not in ('shipped','delivered') or (carrier is not null and tracking_code is not null))
);
create index von_orders_user_created on public.von_orders(user_id,created_at desc);
create index von_orders_status_created on public.von_orders(status,created_at desc);
alter table public.von_orders enable row level security;
revoke all on public.von_orders from public,anon,authenticated;
grant select on public.von_orders to authenticated;

-- Keep privileged helpers in a schema not exposed by PostgREST.
create function von_private.google_user() returns boolean
language sql stable security definer set search_path='' as $$
 select auth.uid() is not null
   and coalesce(auth.jwt()->'app_metadata'->>'provider','')='google'
   and exists(select 1 from auth.users u join auth.identities i on i.user_id=u.id
      where u.id=auth.uid() and u.email_confirmed_at is not null
      and i.provider='google' and lower(i.identity_data->>'email')=lower(u.email)
      and coalesce(i.identity_data->>'email_verified','false')='true')
$$;
create function von_private.is_seller() returns boolean
language sql stable security definer set search_path='' as $$
 select von_private.google_user() and exists(
   select 1 from auth.users u join von_private.sellers s on s.email=lower(u.email)
   join auth.identities i on i.user_id=u.id
   where u.id=auth.uid() and i.provider='google' and lower(i.identity_data->>'email')=s.email
   and coalesce(i.identity_data->>'email_verified','false')='true')
$$;
revoke all on function von_private.google_user(),von_private.is_seller() from public,anon;
grant execute on function von_private.google_user(),von_private.is_seller() to authenticated;
create policy von_orders_owner_or_seller on public.von_orders for select to authenticated
using ((select von_private.google_user()) and (user_id=(select auth.uid()) or (select von_private.is_seller())));

-- Only seller can view all orders. No public or authenticated direct writes.
create function public.von_is_seller() returns boolean language sql stable security invoker set search_path='' as $$
 select von_private.is_seller()
$$;
revoke all on function public.von_is_seller() from public,anon;
grant execute on function public.von_is_seller() to authenticated;

create function von_private.methods(p_amount integer) returns table(method text) language sql stable security definer set search_path='' as $$
 select l.method from von_private.payment_links l
 where von_private.google_user() and l.amount_cents=p_amount and l.active
 and exists(select 1 from public.von_store_settings where id and checkout_enabled)
$$;
revoke all on function von_private.methods(integer) from public,anon;
grant execute on function von_private.methods(integer) to authenticated;
create function public.von_checkout_methods(p_amount integer) returns table(method text)
language sql stable security invoker set search_path='' as $$ select * from von_private.methods(p_amount) $$;
revoke all on function public.von_checkout_methods(integer) from public,anon;
grant execute on function public.von_checkout_methods(integer) to authenticated;

create function von_private.create_order(p_items jsonb,p_shipping jsonb,p_method text,p_terms text,p_request uuid)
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
   if jsonb_typeof(item)<>'object' or item->>'base' is null or item->>'base' not in ('95-black','95-white','95-red','95-solid-red','late-black','late-white','late-blue','dragon','japan','dept-black','dept-white','anonymous') or item->>'bezel' is null or item->>'bezel' not in ('resin','pave','thorn','spike','halo','heart','cross') or item->>'metal' is null or item->>'metal' not in ('silver','gold','rose') or coalesce(item->>'qty','') !~ '^[1-5]$' then raise exception 'Invalid watch configuration'; end if;
   q:=(item->>'qty')::integer; n:=n+q;
   price:=9900+case item->>'bezel' when 'resin' then 0 when 'pave' then 6900 when 'thorn' then 6900 else 7900 end;
   amount:=amount+price*q;
   clean_items:=clean_items||jsonb_build_array(jsonb_build_object('base',item->>'base','bezel',item->>'bezel','metal',case when item->>'bezel'='resin' then 'silver' else item->>'metal' end,'qty',q,'unit_cents',price));
 end loop;
 if n>cfg.max_items then raise exception 'Maximum five watches per online checkout'; end if;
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
revoke all on function von_private.create_order(jsonb,jsonb,text,text,uuid) from public,anon;
grant execute on function von_private.create_order(jsonb,jsonb,text,text,uuid) to authenticated;
create function public.von_create_order(p_items jsonb,p_shipping jsonb,p_method text,p_terms text,p_request uuid)
returns public.von_orders language sql security invoker set search_path='' as $$
 select von_private.create_order(p_items,p_shipping,p_method,p_terms,p_request)
$$;
revoke all on function public.von_create_order(jsonb,jsonb,text,text,uuid) from public,anon;
grant execute on function public.von_create_order(jsonb,jsonb,text,text,uuid) to authenticated;

-- Private bucket: only JPEG proof, 5 MB, one canonical key per pending order.
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
 values ('von-payment-proofs','von-payment-proofs',false,5242880,array['image/jpeg']);
create function von_private.can_upload(p_name text) returns boolean
language sql stable security definer set search_path='' as $$
 select von_private.google_user() and exists(select 1 from public.von_orders o
 where o.user_id=auth.uid() and o.status='awaiting_payment' and p_name=o.user_id::text||'/'||o.id::text||'/proof.jpg')
$$;
create function von_private.can_read_proof(p_name text) returns boolean
language sql stable security definer set search_path='' as $$
 select von_private.google_user() and exists(select 1 from public.von_orders o
 where (o.user_id=auth.uid() or von_private.is_seller()) and p_name=o.user_id::text||'/'||o.id::text||'/proof.jpg')
$$;
revoke all on function von_private.can_upload(text),von_private.can_read_proof(text) from public,anon;
grant execute on function von_private.can_upload(text),von_private.can_read_proof(text) to authenticated;
create policy von_proof_insert on storage.objects for insert to authenticated
with check(bucket_id='von-payment-proofs' and von_private.can_upload(name));
create policy von_proof_view on storage.objects for select to authenticated
using(bucket_id='von-payment-proofs' and von_private.can_read_proof(name));
create policy von_proof_replace on storage.objects for update to authenticated
using(bucket_id='von-payment-proofs' and von_private.can_upload(name))
with check(bucket_id='von-payment-proofs' and von_private.can_upload(name));

create function von_private.submit_proof(p_order uuid) returns public.von_orders
language plpgsql security definer set search_path='' as $$
declare result public.von_orders%rowtype; path text;
begin
 if not von_private.google_user() then raise exception 'Google sign-in required'; end if;
 select * into result from public.von_orders where id=p_order and user_id=auth.uid() for update;
 if not found then raise exception 'Order not found'; end if;
 if result.status='payment_review' then return result; end if;
 if result.status<>'awaiting_payment' then raise exception 'Order cannot accept a new proof'; end if;
 path:=result.user_id::text||'/'||result.id::text||'/proof.jpg';
 if not exists(select 1 from storage.objects where bucket_id='von-payment-proofs' and name=path) then raise exception 'Upload a payment screenshot first'; end if;
 update public.von_orders set status='payment_review',proof_path=path,updated_at=now() where id=result.id returning * into result;
 return result;
end $$;
revoke all on function von_private.submit_proof(uuid) from public,anon;
grant execute on function von_private.submit_proof(uuid) to authenticated;
create function public.von_submit_proof(p_order uuid) returns public.von_orders language sql security invoker set search_path='' as $$
 select von_private.submit_proof(p_order)
$$;
revoke all on function public.von_submit_proof(uuid) from public,anon;
grant execute on function public.von_submit_proof(uuid) to authenticated;

-- Status changes only by the verified Google seller, with exact merchant transaction on verification.
create function von_private.update_order(p_order uuid,p_status text,p_carrier text,p_tracking text,p_verified integer,p_provider_ref text)
returns public.von_orders language plpgsql security definer set search_path='' as $$
declare o public.von_orders%rowtype;
begin
 if not von_private.is_seller() then raise exception 'Seller access required'; end if;
 select * into o from public.von_orders where id=p_order for update;
 if not found then raise exception 'Order not found'; end if;
 if p_status is null or not (
   (o.status='awaiting_payment' and p_status='cancelled') or
   (o.status='payment_review' and p_status in ('payment_confirmed','refunded','cancelled')) or
   (o.status='payment_confirmed' and p_status in ('processing','shipped','refunded')) or
   (o.status='processing' and p_status in ('shipped','refunded')) or
   (o.status='shipped' and p_status in ('shipped','delivered')) or
   (o.status='delivered' and p_status='refunded')
 ) then raise exception 'Invalid order status transition'; end if;
 if p_status='payment_confirmed' and (p_verified is distinct from o.total_cents or p_provider_ref is null or length(trim(p_provider_ref)) not between 4 and 120) then raise exception 'Verify the exact order amount and unique provider transaction reference first'; end if;
 if p_status='shipped' and (p_carrier is null or p_carrier not in ('usps','ups','fedex','dhl') or coalesce(p_tracking,'') !~ '^[A-Za-z0-9-]{5,50}$') then raise exception 'Valid carrier and tracking code required'; end if;
 update public.von_orders set status=p_status,updated_at=now(),
 verified_amount_cents=case when p_status='payment_confirmed' then p_verified else o.verified_amount_cents end,
 provider_reference=case when p_status='payment_confirmed' then trim(p_provider_ref) else o.provider_reference end,
 carrier=case when p_status='shipped' then p_carrier else o.carrier end,
 tracking_code=case when p_status='shipped' then upper(p_tracking) else o.tracking_code end
 where id=p_order returning * into o;
 return o;
end $$;
revoke all on function von_private.update_order(uuid,text,text,text,integer,text) from public,anon;
grant execute on function von_private.update_order(uuid,text,text,text,integer,text) to authenticated;
create function public.von_update_order(p_order uuid,p_status text,p_carrier text,p_tracking text,p_verified integer,p_provider_ref text)
returns public.von_orders language sql security invoker set search_path='' as $$
 select von_private.update_order(p_order,p_status,p_carrier,p_tracking,p_verified,p_provider_ref)
$$;
revoke all on function public.von_update_order(uuid,text,text,text,integer,text) from public,anon;
grant execute on function public.von_update_order(uuid,text,text,text,integer,text) to authenticated;
commit;
