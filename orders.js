'use strict';
const config=window.VON_CONFIG||{};
const approvedHost=location.protocol==='https:'&&!!config.productionOrigin&&location.origin===config.productionOrigin&&!/(^|\.)github\.io$/i.test(location.hostname);
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const statusNames={awaiting_payment:'Awaiting payment',payment_review:'Payment proof pending review',payment_confirmed:'Payment verified',processing:'Preparing your watch',shipped:'Shipped',delivered:'Delivered',cancelled:'Cancelled',refunded:'Refunded'};
const methodNames={merchant_card:'Card / merchant checkout',merchant_cashapp:'Cash App Pay (business)',merchant_wallet:'Apple Pay / Google Pay',zelle:'Zelle business payment'};
const carriers={usps:'USPS',ups:'UPS',fedex:'FedEx',dhl:'DHL'};
const countyStates='AL AK AZ AR CA CO CT DE DC FL GA HI ID IL IN IA KS KY LA ME MD MA MI MN MS MO MT NE NV NH NJ NM NY NC ND OH OK OR PA RI SC SD TN TX UT VT VA WA WV WI WY'.split(' ');
const realOrders=approvedHost;
let client=null,verifiedUser=null,seller=false,shopSettings=null,initializing=null,accountTab='orders',liveOrder=null,shippingDraft=null,liveItems=[],liveRequest='',liveStep='account',liveMethod='',availableMethods=[];
document.body.classList.toggle('is-contact-preview',!approvedHost);
const safeLink=(url)=>{try{const u=new URL(url);return u.protocol==='https:'&&!u.username&&!u.password?u.href:null}catch{return null}};
function trackingURL(o){const n=encodeURIComponent(o.tracking_code||'');if(!/^[A-Za-z0-9-]{5,50}$/.test(o.tracking_code||''))return null;
 return {usps:'https://tools.usps.com/go/TrackConfirmAction?tLabels='+n,ups:'https://www.ups.com/track?tracknum='+n,fedex:'https://www.fedex.com/fedextrack/?trknbr='+n,dhl:'https://www.dhl.com/us-en/home/tracking.html?tracking-id='+n}[o.carrier]||null;
}
const fmtDate=v=>{try{return new Intl.DateTimeFormat('en-US',{month:'short',day:'numeric',year:'numeric'}).format(new Date(v))}catch{return ''}};
const summaryItems=items=>items.map(c=>'<li><b>'+esc(get(bases,c.base).name)+'</b><span>'+esc(get(bezels,c.bezel).name)+(c.bezel==='resin'?'':' · '+esc(metalName(c)))+' · '+esc(originName(c))+' · '+qty(c)+'×</span><strong>'+cents((c.unit_cents!=null?c.unit_cents/100:total(c))*qty(c))+'</strong></li>').join('');
const errorText=(err,fallback='Something went wrong. Please try again.')=>{console.warn('VON order operation failed',err?.code||'');return fallback};
const setMsg=(selector,message)=>{const el=$(selector);if(el)el.textContent=message};
async function ensureClient(){
 if(!approvedHost)throw Error('Live checkout is disabled on this demonstration host.');
 if(initializing)return initializing;
 initializing=(async()=>{
   const sdk=await import('https://cdn.jsdelivr.net/npm/@supabase/supabase-js@'+config.sdkVersion+'/+esm');
   client=sdk.createClient(config.projectUrl,config.publishableKey,{auth:{flowType:'pkce',autoRefreshToken:true,persistSession:true,detectSessionInUrl:true}});
   const result=await client.auth.getUser();verifiedUser=result.data?.user||null;
   if(verifiedUser?.app_metadata?.provider!=='google')verifiedUser=null;
   if(verifiedUser){const result=await client.rpc('von_is_seller');seller=result.data===true}
   const cfg=await client.from('von_store_settings').select('*').eq('id',true).single();
   if(cfg.error)throw cfg.error;shopSettings=cfg.data;
   client.auth.onAuthStateChange((event)=>{
     if(event==='SIGNED_OUT'){verifiedUser=null;seller=false;shippingDraft=null;liveOrder=null;liveItems=[];liveRequest='';document.querySelector('#accountContent').replaceChildren();document.querySelector('#checkoutContent').replaceChildren();if($('#accountDialog').open)renderAccount('orders');if($('#checkout').open)$('#checkout').close()}
   });
   return client;
 })().catch(err=>{initializing=null;throw err});
 return initializing;
}
async function signIn(returnTo){
 try{await ensureClient();const redirect=new URL(location.pathname,location.origin);redirect.searchParams.set('after',returnTo);
  if(returnTo==='checkout')sessionStorage.setItem('von-oauth-build',JSON.stringify({items:liveItems.map(c=>({...normalize(c),qty:qty(c)})),mode:checkoutMode}));
  const {error}=await client.auth.signInWithOAuth({provider:'google',options:{redirectTo:redirect.href,scopes:'openid email profile'}});if(error)throw error;
 }catch(e){setMsg('#accountMessage','Google sign-in is not enabled yet. Contact support.');setMsg('#liveMessage','Google sign-in is not available. Contact support.')}
}
async function getOrders(all=false){
 await ensureClient();if(!verifiedUser)return [];
 let q=client.from('von_orders').select('id,reference,user_id,customer_email,items,total_cents,shipping,payment_method,payment_url,proof_path,provider_reference,verified_amount_cents,status,carrier,tracking_code,created_at,updated_at').order('created_at',{ascending:false}).limit(100);
 if(!all)q=q.eq('user_id',verifiedUser.id);
 const {data,error}=await q;if(error)throw error;return data||[];
}
function orderCard(o,admin=false,isDemo=false){
 const code=trackingURL(o),ship=o.shipping||{},canPay=o.status==='awaiting_payment',status=statusNames[o.status]||'Status unavailable';
 const address=admin?'<div class="seller-address"><b>Ship to</b><p>'+esc(ship.name)+'<br>'+esc(ship.street)+(ship.unit?'<br>'+esc(ship.unit):'')+'<br>'+esc(ship.city)+', '+esc(ship.state)+' '+esc(ship.zip)+' · '+esc(ship.country)+'</p><small>'+esc(o.customer_email)+'</small></div>':'';
 return '<article class="order-card"><div class="order-head"><div><small>'+esc(fmtDate(o.created_at))+'</small><b>'+esc(o.reference)+'</b></div><span class="order-status" data-status="'+esc(o.status)+'">'+esc(status)+'</span></div><div class="order-preview-list">'+o.items.map((c,i)=>'<div class="order-preview-item"><canvas width="122" height="145" data-order-preview="'+i+'" aria-label="Watch preview" role="img"></canvas><div><b>'+esc(get(bases,c.base).name)+'</b><small>'+esc(get(bezels,c.bezel).name)+(c.bezel==='resin'?'':' · '+esc(metalName(c)))+' · '+esc(originName(c))+' · '+qty(c)+'×</small><a class="order-build-link" href="'+esc(buildURL(c))+'" target="_blank" rel="noopener noreferrer">View build</a></div><strong>'+cents((c.unit_cents!=null?c.unit_cents/100:total(c))*qty(c))+'</strong></div>').join('')+'</div><div class="order-amount"><span>Total USD</span><strong>'+cents(o.total_cents/100)+'</strong></div>'+address+(o.tracking_code?'<div class="track-box"><div><b>'+esc(carriers[o.carrier]||'Carrier')+'</b><small>'+esc(o.tracking_code)+'</small></div>'+(isDemo?'<span class="demo-muted">Example code</span>':code?'<a class="track-link" href="'+esc(code)+'" target="_blank" rel="noopener noreferrer">Track package</a>':'')+'</div>':'<p class="order-hint">Tracking will appear when the seller dispatches the watch.</p>')+(canPay&&!admin&&!isDemo?'<button class="primary wide-button" data-resume="'+esc(o.id)+'">Continue payment / upload proof</button>':'')+(admin?adminControls(o,isDemo):'')+'</article>';
}
function adminControls(o,isDemo){
 const choices={awaiting_payment:['cancelled'],payment_review:['payment_confirmed','refunded','cancelled'],payment_confirmed:['processing','shipped','refunded'],processing:['shipped','refunded'],shipped:['shipped','delivered'],delivered:['refunded'],cancelled:[],refunded:[]}[o.status]||[];
 const proof=o.proof_path||isDemo&&o.status==='payment_review'?'<button class="secondary" data-proof="'+esc(o.id)+'">'+(isDemo?'View example proof':'View private payment proof')+'</button>':'';
 return '<div class="seller-actions">'+proof+(choices.length?'<form class="seller-form" data-seller-form="'+esc(o.id)+'"><label>Update order<select name="status" required><option value="">Select status</option>'+choices.map(c=>'<option value="'+c+'">'+esc(statusNames[c])+'</option>').join('')+'</select></label><div class="verify-fields" hidden><label>Exact amount received (USD)<input name="amount" type="number" min="0" step=".01" inputmode="decimal" placeholder="'+(o.total_cents/100).toFixed(2)+'"></label><label>Merchant transaction reference<input name="provider" maxlength="120" autocomplete="off"></label><p>Check the actual merchant account. A screenshot is not proof of settled funds.</p></div><div class="tracking-fields" hidden><label>Carrier<select name="carrier"><option value="">Select carrier</option>'+Object.entries(carriers).map(([id,label])=>'<option value="'+id+'" '+(o.carrier===id?'selected':'')+'>'+label+'</option>').join('')+'</select></label><label>Tracking code<input name="tracking" maxlength="50" value="'+esc(o.tracking_code||'')+'" autocomplete="off"></label></div><label class="verify-check"><input type="checkbox" name="confirm" required> I have checked this update against the actual order.</label><button class="primary" type="submit">Save status</button></form>':'')+(isDemo?'<span class="demo-muted">Email draft unavailable in demo</span>':'<button class="secondary" data-email="'+esc(o.id)+'">Compose customer update</button>')+'</div>';
}
function accountHeader(tab,admin){
 return '<div class="account-tabs"><button data-account-tab="orders" aria-pressed="'+(tab==='orders')+'">Recent orders</button><button data-account-tab="tracking" aria-pressed="'+(tab==='tracking')+'">Track package</button>'+(admin?'<button data-account-tab="seller" aria-pressed="'+(tab==='seller')+'">Seller dashboard</button>':'')+'</div>';
}
async function openAccount(tab='orders'){
 if($('#mobileMenu').open)$('#mobileMenu').close();if($('#info').open)$('#info').close();
 if(!$('#accountDialog').open)$('#accountDialog').showModal();
 await renderAccount(tab);
}
async function renderAccount(tab='orders'){
 accountTab=tab;$('#accountTitle').textContent=tab==='tracking'?'Track my package':tab==='seller'&&seller?'Seller dashboard':'My orders';const box=$('#accountContent');box.innerHTML='<p role="status" id="accountMessage">Loading orders…</p>';
 if(!approvedHost){
  box.innerHTML='<section class="contact-checkout contact-account"><h3>'+(tab==='tracking'?'Track your package':'Order updates')+'</h3><p>Already ordered? Message VON with your order reference for an update or tracking link.</p>'+contactChannels()+'<p class="contact-footnote">This preview does not store customer orders.</p></section>';return;
 }
 try{await ensureClient();if(accountTab!==tab||!$('#accountDialog').open)return;
  if(!verifiedUser){box.innerHTML='<div class="account-notice"><h3>Sign in to view your orders</h3><p>Use the same Google account you used at checkout.</p><button class="co-google" id="accountGoogle">G · Continue with Google</button><p id="accountMessage" role="status"></p></div>'+contactLink();$('#accountGoogle').onclick=()=>signIn('orders');return}
  if(tab==='seller'&&!seller)tab='orders';const arr=(await getOrders(tab==='seller')).filter(o=>tab!=='tracking'||o.tracking_code);if(!$('#accountDialog').open||accountTab!==tab&&accountTab!=='seller')return;
  box.innerHTML='<div class="account-user"><div><b>Signed in with Google</b><small>'+esc(verifiedUser.email)+'</small></div><button class="secondary" id="signOut">Sign out</button></div>'+accountHeader(tab,seller)+'<button class="secondary" id="refreshOrders">Refresh orders</button><div id="ordersList">'+(arr.length?arr.map(o=>orderCard(o,tab==='seller')).join(''):'<div class="order-empty"><h3>No '+(tab==='tracking'?'tracked packages':'orders')+' yet</h3><p>Order updates will appear here.</p></div>')+'</div><p id="accountMessage" role="status"></p>'+contactLink();
  $('#signOut').onclick=async()=>{await client.auth.signOut();verifiedUser=null;seller=false;renderAccount('orders')};
  $('#refreshOrders').onclick=()=>renderAccount(tab);
  bindAccount(arr,tab==='seller',false);
 }catch(e){box.innerHTML='<div class="account-notice"><h3>Could not open orders</h3><p>Try again or contact support.</p><button class="secondary" id="retryOrders">Retry</button></div>'+contactLink();$('#retryOrders').onclick=()=>renderAccount(tab)}
}
function bindAccount(arr,admin,isDemo){
 const box=$('#accountContent');
 box.querySelectorAll('[data-account-tab]').forEach(b=>b.onclick=()=>renderAccount(b.dataset.accountTab));
 box.querySelectorAll('.order-card').forEach((e,i)=>e.querySelectorAll('[data-order-preview]').forEach((c,j)=>drawWatch(c,arr[i].items[j])));
 box.querySelectorAll('[data-resume]').forEach(b=>b.onclick=()=>{const o=arr.find(x=>x.id===b.dataset.resume);if(o){$('#accountDialog').close();liveOrder=o;liveItems=o.items;checkoutItems=o.items;liveStep='proof';renderLiveCheckout();$('#checkout').showModal()}});
 box.querySelectorAll('[data-proof]').forEach(b=>b.onclick=async()=>{const o=arr.find(x=>x.id===b.dataset.proof);if(!o)return;
   try{const {data,error}=await client.storage.from('von-payment-proofs').createSignedUrl(o.proof_path,60);if(error||!data?.signedUrl)throw error||Error('No file');const img=document.createElement('img');img.src=data.signedUrl;img.alt='Private customer payment screenshot';$('#proofViewer').querySelector('.proof-file-wrap').replaceChildren(img);$('#proofViewer').showModal()}catch{setMsg('#accountMessage','Payment screenshot is unavailable.')}
 });
 box.querySelectorAll('[data-email]').forEach(b=>b.onclick=()=>{const o=arr.find(x=>x.id===b.dataset.email);if(!o||!seller)return;const link=trackingURL(o);const itemLines=o.items.map(c=>qty(c)+'× '+get(bases,c.base).name+' · '+get(bezels,c.bezel).name+' · '+metalName(c)+'\nWatch preview: '+buildURL(c)).join('\n\n');const orderPage=new URL(location.pathname,location.origin);orderPage.searchParams.set('after','orders');const body='Hello,\n\nYour VON order '+o.reference+' is now: '+(statusNames[o.status]||o.status)+'.\nOrder total: '+cents(o.total_cents/100)+' USD.\n'+(o.verified_amount_cents!=null?'Verified payment: '+cents(o.verified_amount_cents/100)+' USD.\n':'')+'\n'+itemLines+'\n\nMy orders: '+orderPage.href+'\n'+(link?'Tracking: '+o.tracking_code+'\n'+link+'\n':'')+'\nQuestions? Message @von_sellsz on Instagram.\nVON Atelier';
  // Opens a prefilled draft, never sends it automatically.
  location.href='mailto:'+encodeURIComponent(o.customer_email)+'?subject='+encodeURIComponent('VON order '+o.reference+' update')+'&body='+encodeURIComponent(body)
 });
 box.querySelectorAll('[data-seller-form]').forEach(form=>{
  const status=form.elements.status;
  const adapt=()=>{form.querySelector('.verify-fields').hidden=status.value!=='payment_confirmed';form.querySelector('.tracking-fields').hidden=status.value!=='shipped';form.elements.amount.required=status.value==='payment_confirmed';form.elements.provider.required=status.value==='payment_confirmed';form.elements.carrier.required=status.value==='shipped';form.elements.tracking.required=status.value==='shipped'};
  status.onchange=adapt;adapt();
  form.onsubmit=async e=>{e.preventDefault();const o=arr.find(x=>x.id===form.dataset.sellerForm);if(!o||!form.checkValidity())return;const fd=new FormData(form),next=fd.get('status'),amount=next==='payment_confirmed'?Math.round(Number(fd.get('amount'))*100):null,provider=String(fd.get('provider')||'').trim(),carrier=String(fd.get('carrier')||''),track=String(fd.get('tracking')||'').trim().toUpperCase();
    if(next==='payment_confirmed'&&(amount!==o.total_cents||provider.length<4)){setMsg('#accountMessage','Enter the exact amount and merchant transaction reference.');return}
    if(next==='shipped'&&(!carriers[carrier]||!/^[A-Za-z0-9-]{5,50}$/.test(track))){setMsg('#accountMessage','Enter a valid carrier and tracking code.');return}
    const button=form.querySelector('[type=submit]');button.disabled=true;
    try{if(!seller)throw Error('Seller access required');const {error}=await client.rpc('von_update_order',{p_order:o.id,p_status:next,p_carrier:next==='shipped'?carrier:null,p_tracking:next==='shipped'?track:null,p_verified:amount,p_provider_ref:next==='payment_confirmed'?provider:null});if(error)throw error
     await renderAccount('seller');setMsg('#accountMessage','Order status updated.');toast('Order updated');
    }catch{button.disabled=false;setMsg('#accountMessage','Could not save status. Verify the transition and transaction reference.')}
  };
 });
}
$('#proofViewer').addEventListener('close',()=>$('#proofViewer .proof-file-wrap').replaceChildren());
document.addEventListener('click',e=>{const b=e.target.closest('[data-account]');if(b){openAccount(b.dataset.account);return}});
infoPages.track.body=()=>'<p>See your recent orders and available carrier tracking links.</p><button class="primary wide-button" data-account="tracking">Open package tracking</button>'+contactLink();

// Public preview: private messages only. No payment, account or address collection.
function contactChannels(){
 const arrow='<span aria-hidden="true" class="contact-arrow">↗</span>';
 return '<div class="contact-channels"><a class="contact-channel" href="'+SUPPORT_IG+'" target="_blank" rel="noopener noreferrer"><span class="channel-mark" aria-hidden="true">IG</span><span><b>Instagram</b><small>@von_sellsz</small></span>'+arrow+'</a><a class="contact-channel" href="'+SUPPORT_WA+'" target="_blank" rel="noopener noreferrer"><span class="channel-mark" aria-hidden="true">WA</span><span><b>WhatsApp</b><small>+1 (803) 862-6415</small></span>'+arrow+'</a></div>';
}
// Single visible mini-player; no background playback or eager video downloads.
let stopInquiryMedia=()=>{};
function inquiryReviewHalo(){
 const reviews=testimonials.filter(t=>!t.note);
 return '<section class="floating-reviews" aria-label="Customer reviews"><h3 class="floating-reviews-title">CUSTOMER REVIEWS<span aria-hidden="true"></span></h3><div class="review-carousel-viewport" aria-roledescription="carousel" aria-label="Rotating customer reviews">'+reviews.map((t,i)=>'<article class="floating-review-card" data-review-index="'+i+'" data-position="hidden" aria-hidden="true"><img src="'+t.photo+'" alt="Watch photo supplied with review" decoding="async"><div class="floating-review-copy"><span class="floating-stars" aria-label="5 out of 5 stars">★★★★★</span><blockquote>“'+esc(t.quote)+'”</blockquote><small>'+esc(t.name)+' · Seller-supplied</small></div></article>').join('')+'</div><div class="floating-reviews-footer"><button type="button" data-info="proof" class="floating-proof-link">View all reviews <span aria-hidden="true">↗</span></button></div></section>';
}
function inquiryMedia(){
 return '<section class="inquiry-media" aria-label="Example watch footage"><button type="button" id="inquiryVideoPlay" class="inquiry-video-surface" aria-label="Play reference watch video" title="Tap to play or pause reference footage"><video id="checkoutMiniVideo" muted playsinline preload="none" aria-hidden="true"></video></button></section>';
}
function bindInquiryMedia(c){
 const reviewsRoot=$('#checkoutReviews'),video=$('#checkoutMiniVideo'),play=$('#inquiryVideoPlay');
 const reviewCards=[...reviewsRoot.querySelectorAll('.floating-review-card')];
 let reviewIndex=0,clipIndex=Math.max(0,clips.findIndex(v=>v.id===(c.metal==='gold'?'clip-14':c.metal==='rose'?'work-0':'clip-15')));
 let rotate=!reducedMotion.matches,videoWanted=!reducedMotion.matches&&!navigator.connection?.saveData;
 let timer=0,closed=false;
 const onscreen=()=>!closed&&$('#checkout').open&&!$('#info').open&&!$('#clipDialog').open&&!document.hidden;
 const deck=reviewsRoot.querySelector('.review-carousel-viewport');
 let gestureX=null,gestureY=null,ignoreClickUntil=0,hovered=false;
 const renderQuote=()=>{
  reviewCards.forEach((card,i)=>{
   const delta=(i-reviewIndex+reviewCards.length)%reviewCards.length;
   const pos=delta===0?'current':delta===1?'next':delta===reviewCards.length-1?'prev':'hidden';
   const from=card.dataset.position;
   // An invisible card wraps around the back of the cylinder before it comes forward.
   if(from==='hidden'&&(pos==='prev'||pos==='next')){
    card.classList.add('review-reset');card.dataset.hiddenSide=pos;
    card.getBoundingClientRect();card.classList.remove('review-reset');
    card.getBoundingClientRect();
   }
   if(pos==='hidden'&&(from==='prev'||from==='next'))card.dataset.hiddenSide=from;
   card.dataset.position=pos;
   card.setAttribute('aria-hidden',String(pos!=='current'));
   card.tabIndex=pos==='current'?0:-1;
   if(pos==='current')card.title='Tap to pause or resume reviews. Swipe or use arrow keys to browse.';
   else card.removeAttribute('title');
  });
 };
 const shiftReview=delta=>{reviewIndex=(reviewIndex+delta+reviewCards.length)%reviewCards.length;renderQuote();syncTimer()};
 const syncTimer=()=>{clearInterval(timer);if(rotate&&onscreen())timer=setInterval(()=>{if(hovered||reviewsRoot.matches(':focus-within'))return;shiftReview(1)},4600)};
 const setVideo=()=>{loadWatchClip(video,clips[clipIndex]);if(videoWanted&&onscreen())video.play().catch(()=>{})};
 const syncVideo=()=>{if(videoWanted&&onscreen())video.play().catch(()=>{});else video.pause()};
 const advance=()=>{clipIndex=(clipIndex+1)%clips.length;setVideo()};
 video.onplay=()=>play.setAttribute('aria-label','Pause reference watch video');
 video.onpause=()=>play.setAttribute('aria-label','Play reference watch video');
 video.onended=()=>{if(videoWanted&&onscreen())advance()};
 video.onerror=()=>play.setAttribute('aria-label','Retry reference watch video');
 play.onclick=()=>{videoWanted=video.paused;if(videoWanted&&video.error)setVideo();syncVideo()};
 reviewsRoot.querySelectorAll('[data-info="proof"]').forEach(b=>b.addEventListener('click',()=>{video.pause();clearInterval(timer)}));
 // Pause on hover or by tapping the active card; no separate pause control.
 deck.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse')hovered=true});
 deck.addEventListener('pointerleave',()=>{hovered=false;syncTimer()});
 deck.addEventListener('pointerdown',e=>{if(e.pointerType==='touch'||e.pointerType==='pen'){gestureX=e.clientX;gestureY=e.clientY}});
 deck.addEventListener('pointercancel',()=>{gestureX=null;gestureY=null});
 deck.addEventListener('pointerup',e=>{
  if(gestureX===null)return;
  const dx=e.clientX-gestureX,dy=e.clientY-gestureY;gestureX=null;gestureY=null;
  if(Math.abs(dx)>35&&Math.abs(dx)>Math.abs(dy)){ignoreClickUntil=performance.now()+450;shiftReview(dx<0?1:-1)}
 });
 reviewCards.forEach(card=>{
  card.addEventListener('click',()=>{
   if(performance.now()<ignoreClickUntil)return;
   if(card.dataset.position==='prev'||card.dataset.position==='next'){reviewIndex=Number(card.dataset.reviewIndex);renderQuote();card.blur();syncTimer()}
   else if(card.dataset.position==='current'){rotate=!rotate;card.blur();syncTimer()}
  });
  card.addEventListener('keydown',e=>{
   if(card.dataset.position!=='current')return;
   if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();shiftReview(e.key==='ArrowRight'?1:-1);reviewCards[reviewIndex].focus({preventScroll:true})}
   else if(e.key===' '||e.key==='Enter'){e.preventDefault();rotate=!rotate;card.blur();syncTimer()}
  });
 });
 const visibility=()=>{syncVideo();syncTimer()};
 const motion=()=>{if(reducedMotion.matches){rotate=false;videoWanted=false;visibility()}};
 document.addEventListener('visibilitychange',visibility);reducedMotion.addEventListener?.('change',motion);
 $('#info').addEventListener('close',visibility);$('#clipDialog').addEventListener('close',visibility);
 renderQuote();setVideo();syncTimer();
 stopInquiryMedia=()=>{closed=true;clearInterval(timer);video.pause();video.removeAttribute('src');video.replaceChildren();video.load();document.removeEventListener('visibilitychange',visibility);reducedMotion.removeEventListener?.('change',motion);$('#info').removeEventListener('close',visibility);$('#clipDialog').removeEventListener('close',visibility)};
}
function renderInquiry(c){
 $('#checkoutTitle').textContent='Contact to pay';
 stopInquiryMedia();stopInquiryMedia=()=>{};
 $('#checkout').classList.add('glass-inquiry');$('#checkoutReviews').innerHTML=inquiryReviewHalo();$('#checkoutReviews').hidden=false;
 $('#checkoutContent').innerHTML='<section class="contact-checkout inquiry-checkout"><div class="inquiry-hero"><div class="contact-watch"><canvas id="contactWatch" width="210" height="250" role="img" aria-label="Approximate watch preview"></canvas><div><h3>'+esc(get(bases,c.base).name)+'</h3><p>'+esc(get(bezels,c.bezel).name)+(c.bezel==='resin'?'':' · '+esc(metalName(c)))+' · '+esc(originName(c))+'</p><strong>'+cents(total(c))+'</strong><small class="contact-shipping"><img src="assets/icons/shipping.svg" alt="">Free shipping</small><small class="inquiry-discount">'+esc(discountLabel(c))+'</small>'+(sourceOf(c)==='korea'?'<small class="inquiry-korea">Studio preview · confirm design &amp; fit</small>':'')+'</div></div>'+inquiryMedia()+'</div><div class="inquiry-pay-heading"><h3>Contact to pay!</h3><p>Message VON to arrange your order.</p></div>'+contactChannels()+'<button class="secondary contact-copy" id="copyInquiryBuild" type="button">Copy build details</button><p class="contact-footnote">No payments are taken on this preview.</p></section>';
 drawWatch($('#contactWatch'),c);
 $('#copyInquiryBuild').onclick=()=>copyText('VON watch inquiry\n'+desc(c)+'\nFree shipping to the US from '+originName(c)+(sourceOf(c)==='korea'?' (may take longer)':'')+'\n'+discountLabel(c)+(sourceOf(c)==='korea'?'\nPlease confirm exact design, availability, and bezel fit.':'')+'\nBuild preview: '+buildURL(c));
 if(!$('#checkout').open)$('#checkout').showModal();
 $('#checkout .co-head .close').focus({preventScroll:true});$('#checkout').scrollTop=0;bindInquiryMedia(c);
}
openCheckout=function(items,mode){
 if(!Array.isArray(items)||!items.length)return;
 const c={...normalize(items[0]),qty:1};checkoutMode=mode;checkoutItems=[c];checkoutDone=false;summaryExpanded=false;
 if(!approvedHost){renderInquiry(c);return}
 $('#checkoutTitle').textContent='Checkout';liveOrder=null;liveItems=[c];checkoutItems=liveItems;liveRequest=crypto.randomUUID();shippingDraft=null;liveStep='account';liveMethod='';availableMethods=[];renderLiveCheckout();if(!$('#checkout').open)$('#checkout').showModal();
};
$('#checkout').addEventListener('close',()=>{stopInquiryMedia();stopInquiryMedia=()=>{};$('#checkout').classList.remove('glass-inquiry');$('#checkoutReviews').hidden=true;$('#checkoutReviews').replaceChildren();shippingDraft=null;liveOrder=null;liveItems=[];liveRequest='';availableMethods=[];checkoutItems=[];$('#checkoutContent').replaceChildren()});

const liveLayout=(html)=>{checkoutItems=liveItems;$('#checkoutContent').innerHTML='<div class="co-layout"><section class="co-main-panel">'+html+'<p id="liveMessage" role="status"></p><div class="checkout-support"><small>Order support</small>'+contactLink()+'</div></section>'+checkoutSummary()+'</div>';bindSummary();document.querySelectorAll('[data-summary]').forEach(c=>drawWatch(c,checkoutItems[Number(c.dataset.summary)]));$('#checkout').scrollTop=0};
function field(label,name,max,autocomplete,required=true,value=''){return '<label>'+label+'<input name="'+name+'" maxlength="'+max+'" autocomplete="'+autocomplete+'" '+(required?'required':'')+' value="'+esc(value)+'"></label>'}
async function renderLiveCheckout(){
 if(!approvedHost)return;
 if(liveStep==='account'){
  liveLayout('<h3>Sign in with Google</h3><p>Google sign-in is required to keep your order, payment proof and tracking private.</p><button class="co-google" id="realGoogle" disabled>G · Continue with Google</button>');
  try{await ensureClient();if(liveStep!=='account'||!$('#checkout').open)return;
   if(!verifiedUser){$('#realGoogle').disabled=false;$('#realGoogle').onclick=()=>signIn('checkout');return}
   if(!shopSettings?.checkout_enabled){liveLayout('<h3>Checkout is not open yet</h3><p>Signed in with Google. Payment links and final delivery policies are not active. You can view orders after launch.</p><button class="secondary" data-close="checkout">Continue building</button>');return}
   liveStep='shipping';renderLiveCheckout();
  }catch{setMsg('#liveMessage','Google sign-in or the store service is unavailable. Try again later.')}
 }else if(liveStep==='shipping'){
  if(!verifiedUser||!shopSettings?.checkout_enabled){liveStep='account';return renderLiveCheckout()}
  if(liveItems.length!==1||qty(liveItems[0])!==1||shopSettings.max_items!==1){liveLayout('<h3>One watch per order</h3><p>Checkout one watch at a time. Return to your bag and select a watch.</p>');return}
  const a=shippingDraft||{};
  liveLayout('<h3>Shipping address</h3><p>United States only · '+esc(verifiedUser.email)+'</p><form id="liveShipping" class="live-form"><div class="co-fields">'+field('Full name','name',100,'name',true,a.name)+field('Street address','street',160,'address-line1',true,a.street)+field('Apartment / unit (optional)','unit',40,'address-line2',false,a.unit)+field('City','city',100,'address-level2',true,a.city)+'<label>State<select name="state" required autocomplete="address-level1"><option value="">Select state</option>'+countyStates.map(s=>'<option '+(a.state===s?'selected':'')+'>'+s+'</option>').join('')+'</select></label><label>ZIP code<input name="zip" required maxlength="10" inputmode="numeric" pattern="[0-9]{5}(-[0-9]{4})?" autocomplete="postal-code" value="'+esc(a.zip||'')+'"></label></div><small>Only your seller and your account can access your shipping details.</small><button class="co-main" type="submit">Continue to payment</button></form>');
  $('#liveShipping').onsubmit=async e=>{e.preventDefault();const fd=new FormData(e.target);shippingDraft={...Object.fromEntries(fd),country:'US'};const b=e.target.querySelector('button');b.disabled=true;
   try{const {data,error}=await client.rpc('von_checkout_methods',{p_amount:Math.round(cartTotal(liveItems)*100)});if(error)throw error;availableMethods=(data||[]).map(x=>x.method).filter(x=>methodNames[x]);liveMethod=availableMethods[0]||'';liveStep='payment';renderLiveCheckout()}catch{b.disabled=false;setMsg('#liveMessage','Unable to check payment options.')}
  };
 }else if(liveStep==='payment'){
  if(!verifiedUser||!shippingDraft){liveStep='account';return renderLiveCheckout()}
  const amount=cents(cartTotal(liveItems));
  liveLayout('<h3>Payment and order review</h3><div class="co-address"><span>✓</span><div><b>'+esc(shippingDraft.name)+'</b><small>'+esc(shippingDraft.street)+', '+esc(shippingDraft.city)+', '+esc(shippingDraft.state)+' '+esc(shippingDraft.zip)+'</small></div><button id="editLiveAddress">Edit</button></div><p>One-watch total <strong>'+amount+'</strong> USD. Each additional watch needs a separate checkout and payment.</p>'+(availableMethods.length?'<form id="livePayment" class="live-form"><fieldset class="co-methods"><legend>Choose an approved payment option</legend>'+availableMethods.map(m=>'<label><input type="radio" name="method" value="'+m+'" '+(m===liveMethod?'checked':'')+' required><b>'+methodNames[m]+'</b></label>').join('')+'</fieldset><div class="policy-box"><h4>Delivery</h4><p>'+esc(shopSettings.delivery_policy)+'</p><h4>Returns</h4><p>'+esc(shopSettings.return_policy)+'</p><h4>Privacy</h4><p>'+esc(shopSettings.privacy_policy)+'</p><p>Pay the full confirmed amount. Underpayment is refunded after review; no watch ships. Proof must be verified by the seller.</p></div><label class="verify-check"><input name="terms" type="checkbox" required> I agree to the current order, delivery, returns and privacy policies.</label><button class="co-main" type="submit">Create order · '+amount+'</button></form>':'<p>No approved link for this amount. Contact us for an exact merchant invoice before sending money.</p>'));
  $('#editLiveAddress').onclick=()=>{liveStep='shipping';renderLiveCheckout()};
  if($('#livePayment'))$('#livePayment').onsubmit=async e=>{e.preventDefault();const b=e.target.querySelector('[type=submit]');b.disabled=true;setMsg('#liveMessage','Creating your order…');
   try{const sourceMode=checkoutMode,orderedItem=liveItems[0];const method=new FormData(e.target).get('method');const {data,error}=await client.rpc('von_create_order',{p_items:liveItems.map(c=>({...normalize(c),qty:qty(c)})),p_shipping:shippingDraft,p_method:method,p_terms:shopSettings.terms_version,p_request:liveRequest});if(error)throw error;liveOrder=Array.isArray(data)?data[0]:data;if(!liveOrder?.id)throw Error('Missing order');if(sourceMode==='bag')consumeBagUnit(orderedItem);shippingDraft=null;liveStep='proof';renderLiveCheckout()}catch{b.disabled=false;setMsg('#liveMessage','Could not create the order. No payment has been taken.')}
  };
 }else if(liveStep==='proof'){
  const o=liveOrder;if(!o||o.status!=='awaiting_payment'){liveStep='account';return renderLiveCheckout()}
  const url=safeLink(o.payment_url);
  liveLayout('<h3>Complete payment</h3><div class="order-status-block"><b>'+esc(o.reference)+'</b><strong>'+cents(o.total_cents/100)+'</strong><p>Pay once for this watch only. Use this order reference in the payment note, if the provider allows it.</p></div>'+(url?'<a class="co-main payment-out" href="'+esc(url)+'" target="_blank" rel="noopener noreferrer">Open secure payment provider</a>':'<p>Payment link is not available. Contact support.</p>')+'<h3>Upload payment screenshot</h3><p>After paying, upload a screenshot showing the amount, recipient, date and transaction reference. Crop or redact bank balances, card numbers, addresses and unrelated information.</p><form class="live-form" id="proofForm"><label class="proof-drop"><span>Choose image</span><input type="file" name="proof" accept="image/jpeg,image/png,image/webp" required><small>JPG, PNG or WebP · up to 5 MB</small></label><img hidden id="proofPreview" alt="Selected payment proof preview"><label class="verify-check"><input type="checkbox" name="redacted" required> I have hidden unrelated or sensitive payment information.</label><button class="co-main" type="submit">Submit payment proof</button></form><p class="co-note">This does not mark the order paid. The seller verifies the real transaction first.</p><button class="secondary" id="laterProof">Finish later in My orders</button>');
  let previewUrl='';const input=$('#proofForm input[type=file]');input.onchange=()=>{if(previewUrl)URL.revokeObjectURL(previewUrl);const f=input.files[0],img=$('#proofPreview');img.hidden=true;if(f&&f.size<=5242880&&['image/jpeg','image/png','image/webp'].includes(f.type)){previewUrl=URL.createObjectURL(f);img.src=previewUrl;img.hidden=false}else{input.value='';setMsg('#liveMessage','Choose a JPG, PNG, or WebP under 5 MB.')}};
  $('#laterProof').onclick=()=>{if(previewUrl)URL.revokeObjectURL(previewUrl);$('#checkout').close();openAccount('orders')};
  $('#proofForm').onsubmit=async e=>{e.preventDefault();const b=e.target.querySelector('[type=submit]');b.disabled=true;setMsg('#liveMessage','Uploading privately…');
   try{const f=input.files[0];if(!f||f.size>5242880)throw Error('Invalid file');const bitmap=await createImageBitmap(f);const scale=Math.min(1,1800/Math.max(bitmap.width,bitmap.height)),canvas=document.createElement('canvas');canvas.width=Math.max(1,Math.round(bitmap.width*scale));canvas.height=Math.max(1,Math.round(bitmap.height*scale));const ctx=canvas.getContext('2d');ctx.fillStyle='#fff';ctx.fillRect(0,0,canvas.width,canvas.height);ctx.drawImage(bitmap,0,0,canvas.width,canvas.height);bitmap.close();const blob=await new Promise((resolve,reject)=>canvas.toBlob(b=>b?resolve(b):reject(Error('Invalid image')),'image/jpeg',.88));if(blob.size>5242880)throw Error('Image too large');
    const key=verifiedUser.id+'/'+o.id+'/proof.jpg';const {error:uploadError}=await client.storage.from('von-payment-proofs').upload(key,blob,{contentType:'image/jpeg',upsert:true,cacheControl:'0'});if(uploadError)throw uploadError;const {error}=await client.rpc('von_submit_proof',{p_order:o.id});if(error)throw error;if(previewUrl)URL.revokeObjectURL(previewUrl);liveStep='submitted';renderLiveCheckout()
   }catch{b.disabled=false;setMsg('#liveMessage','Unable to submit proof. Your order is still saved; try again from My orders.')}
  };
 }else if(liveStep==='submitted'){
  liveLayout('<div class="order-success"><span class="confirmation-check">✓</span><h3>Payment proof received</h3><p>'+esc(liveOrder?.reference)+'</p><p>The seller will manually verify your payment. You can check order status and tracking in My orders.</p><button class="co-main" id="liveOrders">View recent orders</button>'+(cart.length?'<button class="secondary" id="liveNextBag">Checkout another watch</button>':'')+'</div>');$('#liveOrders').onclick=()=>{$('#checkout').close();openAccount('orders')};if($('#liveNextBag'))$('#liveNextBag').onclick=()=>{$('#checkout').close();showCart()};
 }
}
if(approvedHost){
 const after=new URLSearchParams(location.search).get('after');
 if(after==='checkout'){let saved;try{saved=JSON.parse(sessionStorage.getItem('von-oauth-build')||'null');sessionStorage.removeItem('von-oauth-build')}catch{};if(saved?.items?.length)openCheckout(saved.items,saved.mode||'single');}
 else if(after==='orders')openAccount('orders');
 // Keep the transactional UI disabled until the seller explicitly opens checkout.
 ensureClient().then(()=>{if(shopSettings?.checkout_enabled){$('.prototype-note').textContent='Custom watch builder';$('.co-head-right small').hidden=false;$('#checkoutNow').textContent='Checkout now ↗';$('.notice').textContent='VON Atelier · Independent custom watch builder · Not affiliated with CASIO'}}).catch(()=>{});
}
