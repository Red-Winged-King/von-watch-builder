'use strict';
const $=s=>document.querySelector(s);
const bases=[
{id:'95-black',name:'9-to-5 · Black',asset:1,cx:600,cy:484,width:690,top:22,bottom:1111,price:99},
{id:'95-white',name:'9-to-5 · White',asset:2,cx:600,cy:480,width:685,top:0,bottom:1026,price:99},
{id:'95-red',name:'9-to-5 · Red on black',asset:3,cx:598,cy:480,width:689,top:17,bottom:1049,price:99},
{id:'95-solid-red',name:'9-to-5 · Red',asset:4,cx:597,cy:478,width:695,top:22,bottom:1044,price:99},
{id:'late-black',name:'Already late · Black',asset:5,cx:598,cy:484,width:686,top:31,bottom:1157,price:99},
{id:'late-white',name:'Already late · White',asset:6,cx:601,cy:486,width:695,top:52,bottom:1148,price:99},
{id:'late-blue',name:'Already late · Blue lettering',asset:7,cx:601,cy:486,width:695,top:52,bottom:1148,price:99},
{id:'dragon',name:'Dragon',asset:0,cx:597,cy:478,width:689,top:123,bottom:1070,price:99},
{id:'japan',name:'Sakura',asset:8,cx:598,cy:470,width:691,top:0,bottom:1039,price:99},
{id:'dept-black',name:'Shock Dept. · Black',asset:9,cx:598,cy:477,width:682,top:0,bottom:989,price:99},
{id:'dept-white',name:'Shock Dept. · White',asset:10,cx:599,cy:476,width:662,top:0,bottom:989,price:99},
{id:'anonymous',name:'Anonymous',asset:11,cx:598,cy:478,width:679,top:0,bottom:995,price:99}];
const bezels=[
{id:'resin',name:'Original resin',price:0,desc:'Original watch case'},
{id:'pave',asset:'buss',name:'Bussdown',price:69,desc:'Round stone setting'},
{id:'thorn',asset:'thorn',name:'Thorn',price:69,desc:'Pointed inner edge'},
{id:'spike',asset:'spike',name:'Spike',price:79,desc:'Radial setting'},
{id:'halo',asset:'ak',name:'AK',price:79,desc:'Patterned pavé'},
{id:'heart',asset:'heart',name:'Heart',price:79,desc:'Red heart accents'},
{id:'cross',asset:'cross',name:'Cross',price:79,desc:'Cross-shaped accents'}];
const metals=[{id:'silver',name:'Silver',colors:['#fbffff','#a6b2b8','#343f47']},{id:'gold',name:'Yellow gold',colors:['#fff3ba','#c79a38','#74501d']},{id:'rose',name:'Rose gold',colors:['#ffe5d7','#cf907d','#765047']}];
const includedItems=[
 {name:'G-SHOCK metal box',icon:'tin',value:8},
 {name:'G-SHOCK cardboard cover',icon:'box',value:3},
 {name:'CASIO G-SHOCK bag',icon:'bag',value:4},
 {name:'G-SHOCK card',icon:'card',value:1,note:'No warranty'},
 {name:'CASIO G-SHOCK manual',icon:'manual',value:2},
 {name:'Thank you card',icon:'thanks',value:1}
];
const defaults={base:'95-black',bezel:'pave',metal:'silver'};
const money=n=>'$'+n.toLocaleString('en-US');
const cents=n=>n.toLocaleString('en-US',{style:'currency',currency:'USD',minimumFractionDigits:Number.isInteger(n)?0:2,maximumFractionDigits:2});
const extrasValue=includedItems.reduce((sum,item)=>sum+item.value,0);
const icon=(name,cls='')=>'<img class="small-icon '+cls+'" src="assets/icons/'+name+'.svg" alt="" width="24" height="24" aria-hidden="true">';
const struckValue=value=>'<s class="estimated-price">'+cents(value)+'</s>';
const paymentMethods=[
 {id:'cashapp',name:'Cash App',mark:'$',desc:'Payment link · planned',badge:'cash'},
 {id:'applepay',name:'Apple Pay',mark:'Pay',desc:'Digital wallet · planned',badge:'apple'},
 {id:'googlepay',name:'Google Pay',mark:'G Pay',desc:'Digital wallet · planned',badge:'google'},
 {id:'zelle',name:'Zelle',mark:'Z',desc:'Bank transfer · planned',badge:'zelle'},
 {id:'card',name:'Credit / debit card',mark:'▰',badge:'card'}
];
const sellerProfile='https://www.depop.com/von_sells_swag/';
const fullPaymentPolicy='Full payment is required before fulfillment. If you pay less than the final order total, your partial payment will be refunded to the original payer and the order will not be fulfilled.';
const paymentPolicy=amount=>'<div class="payment-policy"><div><b>Pay exactly '+cents(amount)+'</b><p>Underpayments will be refunded; no watch will be shipped.</p></div></div>';
const paymentBadges=()=>'<div class="payment-badges" aria-label="Planned payment methods">'+paymentMethods.map(m=>'<span class="payment-badge"><span class="payment-mark '+m.badge+'">'+m.mark+'</span>'+m.name+'</span>').join('')+'</div>';
const shippingOffer=()=>'<div class="shipping-offer">'+icon('shipping')+'<div><b>Free shipping</b><small>Proposed delivery offer</small></div><strong>$0.00</strong></div>';
const get=(list,id)=>list.find(x=>x.id===id)||list[0];
const normalize=c=>Object.fromEntries(Object.entries(defaults).map(([key,val])=>[key,( {base:bases,bezel:bezels,metal:metals}[key].some(x=>x.id===c?.[key])?c[key]:val)]));
const read=(k,f)=>{try{return JSON.parse(localStorage.getItem(k))??f}catch{return f}};
const write=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch{}};
let state=normalize(read('von-config-v2',defaults)),step=0,cart=read('von-cart-v5',read('von-cart-v2',[])),editIndex=-1,photoMode=false;
if(!Array.isArray(cart))cart=[];cart=cart.map(c=>({...normalize(c),qty:Math.max(1,Math.min(99,Math.trunc(Number(c?.qty)||1)))}));
try{const q=new URLSearchParams(location.search); if(q.has('base')) state=normalize(Object.fromEntries(q))}catch{}
const qty=c=>c.qty||1;
const cartCount=()=>cart.reduce((n,c)=>n+qty(c),0);
const cartTotal=items=>items.reduce((n,c)=>n+total(c)*qty(c),0);
const selectionKey=c=>[c.base,c.bezel,c.bezel==='resin'?'':c.metal].join('|');
const BASE_DISCOUNT=25;
const basePrice=b=>Math.floor(b.price*(100-BASE_DISCOUNT)/100);
const baseSavings=b=>b.price-basePrice(b);
const total=c=>basePrice(get(bases,c.base))+get(bezels,c.bezel).price;
const totalSavings=items=>items.reduce((n,c)=>n+baseSavings(get(bases,c.base))*qty(c),0);
const shortBase=b=>({'95-black':'9:5 Black','95-white':'9:5 White','95-red':'9:5 Red / Black','95-solid-red':'9:5 Red','late-black':'Late Black','late-white':'Late White','late-blue':'Late Blue','dept-black':'Dept. Black','dept-white':'Dept. White'}[b.id]||b.name);
const shortMetal=m=>m==='gold'?'Gold':m==='rose'?'Rose gold':'Silver';
const metalName=c=>c.bezel==='resin'?'Resin':get(metals,c.metal).name;
const buildName=c=>get(bases,c.base).name+' / '+metalName(c);
// Photographic compositor. Source images remain unchanged. Each watch's
// dial center and each bezel's transparent opening are independently calibrated.
const bezelCenters={
'buss-silver':[287.4,301.6],'buss-gold':[282.2,303.6],'buss-rose':[281.7,303.8],
'thorn-silver':[295.5,293.5],'thorn-gold':[294.6,300.2],'thorn-rose':[294.3,299.6],
'spike-silver':[289.6,301.3],'spike-gold':[287.1,301.5],'spike-rose':[287.5,305.5],
'ak-silver':[293.8,289.1],'ak-gold':[294.7,288.6],'ak-rose':[295.4,289],
'heart-silver':[294.2,294.7],'heart-gold':[290.9,323.5],'heart-rose':[290.7,323.5],
'cross-silver':[581.8,611.6],'cross-gold':[584.4,611.3],'cross-rose':[586.2,611.3]};
// Maximum clear aperture span, measured from the alpha channel of each source.
const bezelApertures={
'buss-silver':419,'buss-gold':414,'buss-rose':415,
'thorn-silver':415,'thorn-gold':410,'thorn-rose':411,
'spike-silver':421,'spike-gold':411,'spike-rose':417,
'ak-silver':425,'ak-gold':421,'ak-rose':423,
'heart-silver':425,'heart-gold':416,'heart-rose':417,
'cross-silver':819,'cross-gold':825,'cross-rose':838};
const watchURL=b=>'assets/watch-'+b.asset+'.webp';
const thumbURL=b=>'assets/thumbs/watch-'+b.asset+'.webp';
const bezelURL=(z,m)=>'assets/bezel-'+z.asset+'-cz-'+m+'.webp';
const imageCache=new Map();
function loadImage(url){
 if(!imageCache.has(url)){
  const promise=new Promise((resolve,reject)=>{const i=new Image();i.decoding='async';i.onload=()=>{if(i.decode)i.decode().catch(()=>{}).then(()=>resolve(i));else resolve(i)};i.onerror=()=>reject(new Error('Missing asset: '+url));i.src=url;});
  imageCache.set(url,promise);promise.catch(()=>{if(imageCache.get(url)===promise)imageCache.delete(url)});
 }
 return imageCache.get(url);
}
const versions=new WeakMap();
async function drawWatch(canvas,conf,mode='watch'){
 const version=(versions.get(canvas)||0)+1; versions.set(canvas,version);
 const b=get(bases,conf.base),z=get(bezels,conf.bezel),metal=get(metals,conf.metal).id;
 const basePromise=loadImage(watchURL(b)), overlayPromise=z.id==='resin'?Promise.resolve(null):loadImage(bezelURL(z,metal));
 try{
 const [base,overlay]=await Promise.all([basePromise,overlayPromise]);
 if(versions.get(canvas)!==version)return false;
 const W=canvas.width,H=canvas.height,ctx=canvas.getContext('2d');
 ctx.clearRect(0,0,W,H);
 ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';
 if(mode==='bezel'){
  const im=overlay||base;
  const f=Math.min((W-12)/im.naturalWidth,(H-10)/im.naturalHeight);
  ctx.drawImage(im,(W-im.naturalWidth*f)/2,(H-im.naturalHeight*f)/2,im.naturalWidth*f,im.naturalHeight*f);
  return true;
 }
 // Scale from case width rather than source canvas size, keeping the model
 // consistent as the customer switches between different source crops.
 const key=z.asset+'-'+metal;
 const ovScale=overlay?Math.min(b.width*1.045/overlay.naturalWidth,b.width*.70/bezelApertures[key]):0;
 const [hx,hy]=overlay?bezelCenters[z.asset+'-'+metal]:[0,0];
 const ox=b.cx-hx*ovScale,oy=b.cy-hy*ovScale;
 const top=Math.min(b.top,overlay?oy:b.top);
 const bottom=Math.max(b.bottom,overlay?oy+overlay.naturalHeight*ovScale:b.bottom);
 const f=Math.min(W/(b.width*1.20),H/((bottom-top)*1.07));
 const tx=W/2-b.cx*f,ty=H/2-(top+bottom)*f/2;
 ctx.save();ctx.translate(tx,ty);ctx.scale(f,f);
 if(overlay){
  // Keep the original dial and straps; the replacement bezel covers the
  // original resin case instead of leaving old case corners protruding.
  ctx.save();ctx.beginPath();
  ctx.arc(b.cx,b.cy,b.width*.371,0,Math.PI*2);
  ctx.rect(b.cx-b.width*.335,0,b.width*.67,b.cy-b.width*.27);
  ctx.rect(b.cx-b.width*.335,b.cy+b.width*.27,b.width*.67,1200-(b.cy+b.width*.27));
  ctx.clip();ctx.drawImage(base,0,0);ctx.restore();
  ctx.drawImage(overlay,ox,oy,overlay.naturalWidth*ovScale,overlay.naturalHeight*ovScale);
 }else ctx.drawImage(base,0,0);
 ctx.restore();
 return true;
 }catch(err){if(versions.get(canvas)===version&&canvas!==stagingCanvas){const g=canvas.getContext('2d');g.clearRect(0,0,canvas.width,canvas.height);g.font='14px sans-serif';g.fillStyle='#bdbdbd';g.textAlign='center';g.fillText('Photo unavailable',canvas.width/2,canvas.height/2)}console.warn(err.message);return false}
}
// Transitions animate the composited canvas as a single GPU-friendly layer.
// Decode/draw the incoming image offscreen first; never clear the visible watch
// until the next complete image is ready. A request token protects rapid taps.
const mainCanvas=$('#watch'), stagingCanvas=document.createElement('canvas');
stagingCanvas.width=mainCanvas.width;stagingCanvas.height=mainCanvas.height;
const reducedMotion=window.matchMedia('(prefers-reduced-motion: reduce)');
let previewSequence=0,requestedKey='',displayedKey='',stageAnimation=null;
const previewKey=c=>[c.base,c.bezel,c.bezel==='resin'?'':c.metal].join('|');
function stopStageAnimation(){if(stageAnimation){stageAnimation.cancel();stageAnimation=null}}
function commitPreview(key){
 const ctx=mainCanvas.getContext('2d');
 ctx.clearRect(0,0,mainCanvas.width,mainCanvas.height);
 ctx.drawImage(stagingCanvas,0,0);
 displayedKey=key;
 $('#watchWrap').classList.add('has-watch');$('#watchWrap').setAttribute('aria-busy','false');$('#previewStatus').textContent='';$('#retryPreview').hidden=true;$('#watchWrap').classList.remove('preview-failed');
}
async function transitionPreview(conf){
 const key=previewKey(conf);
 if(key===requestedKey)return;
 const token=++previewSequence;
 requestedKey=key;
 stopStageAnimation();$('#retryPreview').hidden=true;$('#watchWrap').classList.remove('preview-failed');
 if(key===displayedKey){$('#watchWrap').setAttribute('aria-busy','false');$('#previewStatus').textContent='';return}
 $('#watchWrap').setAttribute('aria-busy','true');
 $('#previewStatus').textContent=displayedKey?'Updating preview…':'Loading watch…';
 const loaded=await drawWatch(stagingCanvas,{...conf});
 if(token!==previewSequence)return;
 if(!loaded){requestedKey='';$('#watchWrap').setAttribute('aria-busy','false');$('#watchWrap').classList.add('preview-failed');$('#previewStatus').textContent=displayedKey?'Preview unavailable — showing previous build.':'Watch photo unavailable.';$('#retryPreview').hidden=false;return}
 if(reducedMotion.matches||!mainCanvas.animate||!displayedKey){
  stopStageAnimation();commitPreview(key);return;
 }
 // If a tap arrives mid-transition, continue from the actual visible transform.
 const current=getComputedStyle(mainCanvas);
 const from={transform:current.transform==='none'?'scale(1)':current.transform,opacity:current.opacity};
 stopStageAnimation();
 const out=mainCanvas.animate([from,{transform:'scale(.94)',opacity:.40}],{duration:105,easing:'cubic-bezier(.38,0,.72,1)',fill:'forwards'});
 stageAnimation=out;
 try{await out.finished}catch{return}
 if(token!==previewSequence){if(stageAnimation===out)stopStageAnimation();return}
 commitPreview(key);
 stopStageAnimation();
 const incoming=mainCanvas.animate([
  {transform:'scale(.94)',opacity:.42,offset:0},
  {transform:'scale(1.015)',opacity:1,offset:.72},
  {transform:'scale(1)',opacity:1,offset:1}
 ],{duration:235,easing:'cubic-bezier(.18,.8,.28,1)',fill:'both'});
 stageAnimation=incoming;
 try{await incoming.finished}catch{return}
 if(stageAnimation===incoming)stopStageAnimation();
}
$('#retryPreview').onclick=()=>{requestedKey='';transitionPreview(photoMode?{...state,bezel:'resin'}:state)};
reducedMotion.addEventListener?.('change',()=>{
 if(reducedMotion.matches){stopStageAnimation();requestedKey='';transitionPreview(photoMode?{...state,bezel:'resin'}:state)}
});
document.addEventListener('visibilitychange',()=>document.body.classList.toggle('motion-paused',document.hidden));
if('IntersectionObserver' in window)new IntersectionObserver(([e])=>e.target.classList.toggle('is-offscreen',!e.isIntersecting),{threshold:0.05}).observe($('.stage'));
function canvas(id,w=150,h=170){return '<canvas data-preview="'+id+'" width="'+w+'" height="'+h+'" aria-hidden="true"></canvas>'}
function baseCard(b){return '<button class="option '+(state.base===b.id?'selected':'')+'" data-base="'+b.id+'" aria-label="'+b.name+' · '+money(basePrice(b))+'" aria-pressed="'+(state.base===b.id)+'"><img class="product-photo" src="'+thumbURL(b)+'" alt="" width="252" height="252" loading="lazy" decoding="async"><strong><span class="desktop-label">'+b.name+'</span><span class="mobile-label">'+shortBase(b)+'</span></strong><small>'+money(basePrice(b))+'</small></button>'}
function sectionTitle(h,p){return '<div class="intro"><h2>'+h+'</h2><p>'+p+'</p></div>'}


let lastPanelSignature='',lastPanelStep=-1,lastBezelThumbnailMetal='';
function refreshSelection(panel){
 for(const key of Object.keys(defaults))panel.querySelectorAll('[data-'+key+']').forEach(button=>{
  const selected=button.dataset[key]===state[key];button.classList.toggle('selected',selected);button.setAttribute('aria-pressed',String(selected));
 });
}
function updateBezelControls(panel){
 const resin=state.bezel==='resin';
 const finishes=panel.querySelector('#metalChoices');
 if(finishes)finishes.hidden=resin;
 const note=panel.querySelector('#resinNote');
 if(note)note.hidden=!resin;
 if(lastBezelThumbnailMetal!==state.metal){
  lastBezelThumbnailMetal=state.metal;
  panel.querySelectorAll('canvas[data-preview]').forEach(c=>drawWatch(c,{...state,bezel:c.dataset.preview.slice(2)},'bezel'));
 }
}
function renderPanel(){
 const panel=$('#panelContent');const b=get(bases,state.base),z=get(bezels,state.bezel);
 const sig=[String(step),step===1?state.base:step===2?JSON.stringify(state):''].join(':');
 if(sig===lastPanelSignature){refreshSelection(panel);if(step===1)updateBezelControls(panel);return}
 const changed=lastPanelStep!==step&&lastPanelStep!==-1;lastPanelStep=step;lastPanelSignature=sig;
 if(step===0)panel.innerHTML=sectionTitle('Choose a dial','Choose your base watch. Ice is optional.')+'<div class="base-price-offer"><span class="discount-mark">25% off base</span><span><b>'+cents(basePrice(b))+'</b> <small><s>'+cents(b.price)+'</s></small></span></div>'+'<div class="section-label">Custom dials <span>From '+money(basePrice(b))+'</span></div><div class="options">'+bases.map(baseCard).join('')+'</div>';
 if(step===1){
  panel.innerHTML=sectionTitle('Choose your ice','Pick a bezel and metal finish. Original resin adds $0.')+
   '<div class="section-label">Bezel style</div><div class="options">'+bezels.map(z=>'<button class="option bezel '+(state.bezel===z.id?'selected':'')+'" data-bezel="'+z.id+'" aria-pressed="'+(state.bezel===z.id)+'">'+canvas('z-'+z.id,180,150)+'<strong>'+z.name+'</strong><small>'+(z.price?'+'+money(z.price):'Included')+'</small></button>').join('')+'</div>'+
   '<div id="metalChoices"><div class="section-label">Metal finish</div><div class="finishes">'+metals.map(m=>'<button class="option finish '+(state.metal===m.id?'selected':'')+'" data-metal="'+m.id+'" aria-pressed="'+(state.metal===m.id)+'"><span class="swatch" style="background:linear-gradient(135deg,'+m.colors.join(',')+')"></span><strong>'+m.name+'</strong></button>').join('')+'</div></div><p id="resinNote" class="disclaimer" hidden>Original resin keeps the original watch case. No metal finish is needed.</p>';
  panel.querySelector('.intro').after(panel.querySelector('#metalChoices'));
  lastBezelThumbnailMetal='';updateBezelControls(panel);
 }
 if(step===2){
  const metal=get(metals,state.metal);
  const photo=(url)=>'<span class="review-thumb"><img src="'+url+'" alt="" width="40" height="40"></span>';
  const rows=[
   ['Base watch',b.name,money(basePrice(b)),0,photo(watchURL(b))],
   ['Bezel',z.name,z.price?'+'+money(z.price):'Included',1,z.asset?photo(bezelURL(z,state.metal)):photo(watchURL(b))],
   ['Metal finish',metalName(state),'Included',1,'<span class="review-thumb"><span class="review-swatch" style="background:linear-gradient(135deg,'+((z.id==='resin')?['#d9dad5','#656963'].join(','):metal.colors.join(','))+')"></span></span>']
  ];
  panel.innerHTML=sectionTitle('Review your build','Check your selections, total and included items.')+
   '<div class="review-card">'+rows.map(([title,val,price,i,thumb])=>'<div class="review-row">'+thumb+'<div><small>'+title+'</small><b>'+val+'</b></div><span>'+price+'</span><button data-edit="'+i+'">Edit</button></div>').join('')+'<div class="review-discount"><span>25% base savings (included)</span><strong>'+cents(baseSavings(b))+'</strong></div><div class="review-total"><span>Watch total</span><span>'+cents(total(state))+'</span></div></div>'+
   '<details class="included-details" open><summary><span>Included with your watch</span><b>6 items · Free</b></summary><div class="package-card"><ul class="package-list">'+includedItems.map(item=>'<li><span class="package-icon">'+icon(item.icon)+'</span><span class="package-name">'+item.name+(item.note?'<small>'+item.note+'</small>':'')+'</span><span class="package-qty">1×</span>'+struckValue(item.value)+'</li>').join('')+'</ul>'+
   '<div class="extras-summary"><span>Estimated value '+struckValue(extrasValue)+'</span><div><b>Your extras total</b><strong>$0.00</strong></div><small>All six are complimentary with your watch.</small></div></div></details>'+
   '<div class="review-bottom">'+shippingOffer()+'<div class="order-total"><span>Order total <small>USD · including extras and shipping</small></span><strong>'+cents(total(state))+'</strong></div><div class="payment-plans"><h3>Planned payment methods</h3>'+paymentBadges()+paymentPolicy(total(state))+'</div></div>'+
   '<section class="review-questions"><h3>Before you order</h3><details><summary>What will the finished watch look like?</summary><p>Preview is approximate. Stones, metal tone, and dial color can look slightly different on the finished watch. <button data-info="proof" class="inline-link">See source photos</button>.</p></details><details><summary>When will it ship? Can I return it?</summary><p>Delivery estimates, return eligibility, and any warranty on the modified watch must be confirmed before a real purchase. <button data-info="delivery" class="inline-link">Shipping &amp; returns</button>.</p></details><details><summary>Who am I buying from?</summary><p>VON Atelier is an independent custom-watch concept, not affiliated with CASIO. <button data-info="social" class="inline-link">Seller information</button>.</p></details></section><button class="secondary share" id="share">Copy shareable build link</button><p class="disclaimer">Accessory amounts are estimated values, not previous selling prices. Product preview composed from separate photographs. Pricing and availability are provisional. G-SHOCK and CASIO are their respective owners’ trademarks.</p>';
 }
 if(step===2)syncIncludedDetails();
 if(changed&&!reducedMotion.matches&&panel.animate)panel.animate([{opacity:.64,transform:'translateY(5px)'},{opacity:1,transform:'translateY(0)'}],{duration:200,easing:'cubic-bezier(.2,.75,.3,1)'});
}
let priceAnimation=null;
function updatePreview(){
 transitionPreview(photoMode?{...state,bezel:'resin'}:state);
 $('#buildName').textContent=buildName(state);
 $('#buildDetail').textContent='GA-2100 · '+get(bezels,state.bezel).name+' · '+metalName(state);
 $('#previewMode').textContent=photoMode?'ORIGINAL BASE PHOTO':'CUSTOM PREVIEW';
 const b=get(bases,state.base),z=get(bezels,state.bezel);
 $('#mobileBaseChip').textContent=shortBase(b);
 $('#mobileIceChip').textContent=z.id==='resin'?'Original resin':z.name+' · '+shortMetal(state.metal);
 $('#mobileIceChip').setAttribute('aria-label','Change ice: '+$('#mobileIceChip').textContent);
 $('#mobileBaseChip').setAttribute('aria-label','Change dial: '+b.name);
 $('#stageTotal').textContent=money(total(state));
 $('#choiceSummary').innerHTML=[['Base',b.name,money(basePrice(b))],['Bezel',z.name,z.price?'+'+money(z.price):'Included'],['Finish',metalName(state),'+$0']].map(([label,name,price])=>'<div class="choice-row"><span>'+label+'</span><b>'+name+'</b><strong>'+price+'</strong></div>').join('')+'<div class="choice-row base-savings"><span>Base savings included</span><b></b><strong>'+cents(baseSavings(b))+'</strong></div>';
 const totalElement=$('#total'),nextPrice=money(total(state));
 if(totalElement.textContent!==nextPrice){
  totalElement.textContent=nextPrice;
  if(!reducedMotion.matches&&totalElement.animate){priceAnimation?.cancel();priceAnimation=totalElement.animate([{transform:'translateY(3px)',opacity:.5},{transform:'translateY(0)',opacity:1}],{duration:180,easing:'ease-out'})}
 }
 $('#bagCount').textContent=cartCount();$('#bag').setAttribute('aria-label','Open shopping bag, '+cartCount()+' '+(cartCount()===1?'item':'items'));
 const button=$('#photoToggle');button.hidden=state.bezel==='resin';button.textContent=photoMode?'Custom':'Original';button.setAttribute('aria-label',photoMode?'View custom build':'View original watch');
}
function render(){document.body.dataset.studioStep=String(step);write('von-config-v2',state);updatePreview();renderPanel();document.querySelectorAll('[data-step]').forEach(t=>{let n=Number(t.dataset.step);t.classList.toggle('active',n===step);t.classList.toggle('done',n<step);t.setAttribute('aria-current',n===step?'step':'false')});$('#back').hidden=step===0;$('#next').textContent=['Choose ice','Review build',editIndex>=0?'Update bag':'Add to bag'][step];$('#checkoutNow').hidden=step!==2}
function setStep(n){const prev=step;step=Math.max(0,Math.min(2,n));render();if(prev!==step){window.scrollTo({top:0,behavior:reducedMotion.matches?'auto':'smooth'});const h=$('#panelContent h2');if(h){h.tabIndex=-1;h.focus({preventScroll:true})}}}
$('#mobileBaseChip').onclick=()=>setStep(0);
$('#mobileIceChip').onclick=()=>setStep(1);
document.querySelector('[data-home]').onclick=()=>{$('#mobileMenu').close();setStep(0)};
const priceQuery=window.matchMedia('(min-width:761px)');
const syncPricing=()=>{$('#stagePricing').open=priceQuery.matches};
syncPricing();priceQuery.addEventListener?.('change',syncPricing);
function syncIncludedDetails(){const d=$('.included-details');if(d)d.open=priceQuery.matches}
priceQuery.addEventListener?.('change',syncIncludedDetails);

let toastTimer;function toast(t){const el=$('#toast');const active=[...document.querySelectorAll('dialog[open]')].at(-1)||document.body;active.append(el);el.textContent=t;el.classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.classList.remove('show'),2200)}
async function copyText(t){try{await navigator.clipboard.writeText(t);toast('Copied to clipboard')}catch{const previous=document.activeElement;const a=document.createElement('textarea');a.value=t;a.className='clipboard-temp';const active=[...document.querySelectorAll('dialog[open]')].at(-1)||document.body;active.append(a);a.select();let ok=false;try{ok=document.execCommand('copy')}catch{}a.remove();previous?.focus?.({preventScroll:true});if(ok)toast('Copied to clipboard');else{$('#copyFallbackText').value=t;$('#copyFallback').showModal();$('#copyFallbackText').focus();$('#copyFallbackText').select()}}}
const desc=c=>buildName(c)+' · '+get(bezels,c.bezel).name+' — '+money(total(c));
function showCart(focusSelector){
 const items=$('#cartItems');
 items.innerHTML=cart.length?cart.map((c,i)=>'<div class="cart-item">'+canvas('cart-'+i,150,190)+'<div><div class="cart-line"><h3>'+buildName(c)+'</h3><b>'+money(total(c)*qty(c))+'</b></div><p>'+get(bezels,c.bezel).name+' · '+money(total(c))+' each</p><div class="qty-controls"><button data-qty="'+i+'" data-delta="-1" aria-label="Decrease quantity for '+buildName(c)+'" '+(qty(c)<=1?'disabled':'')+'>−</button><span>'+qty(c)+'</span><button data-qty="'+i+'" data-delta="1" aria-label="Increase quantity for '+buildName(c)+'" '+(qty(c)>=99?'disabled':'')+'>+</button></div><div class="cart-row-actions"><button data-cart-edit="'+i+'">Edit</button><button data-remove="'+i+'">Remove</button><button class="cart-one" data-cart-one="'+i+'">Checkout 1 · '+cents(total(c))+'</button></div></div></div>').join(''):'<div class="empty">Your bag is empty. Build a watch to get started.</div>';
 items.querySelectorAll('canvas').forEach((c,i)=>drawWatch(c,cart[i]));
 $('#subtotal').textContent=cents(cartTotal(cart));$('#cartSavings').hidden=!cart.length;$('#cartSavings strong').textContent=cents(totalSavings(cart));$('#cartCheckout').textContent=cart.length?'Checkout next watch · '+cents(total(cart[0])):'Checkout next watch';$('#cartShipping').hidden=!cart.length;$('#cartExtras').hidden=!cart.length;
 $('#copyOrder').disabled=!cart.length;$('#cartCheckout').disabled=!cart.length;$('#bagCount').textContent=cartCount();if(!$('#cart').open)$('#cart').showModal();if(focusSelector){const button=items.querySelector(focusSelector);if(button&&!button.disabled)button.focus({preventScroll:true});else $('#cartClose').focus({preventScroll:true})}
}
function saveCart(){write('von-cart-v5',cart);$('#bagCount').textContent=cartCount();$('#bag').setAttribute('aria-label','Open shopping bag, '+cartCount()+' '+(cartCount()===1?'item':'items'))}
window.addEventListener('storage',e=>{if(e.key!=='von-cart-v5')return;const saved=read('von-cart-v5',[]);cart=Array.isArray(saved)?saved.map(c=>({...normalize(c),qty:Math.max(1,Math.min(99,Math.trunc(Number(c?.qty)||1)))})):[];if(editIndex>=0){editIndex=-1;toast('Bag changed in another tab; your current build is unchanged.')}render();if($('#cart').open)showCart();if($('#checkout').open&&checkoutMode==='bag'&&!checkoutDone){$('#checkout').close();showCart();toast('Bag updated. Please review before checkout.')}})
function storeBuild(){
 let conf={...state,qty:1};
 if(editIndex>=0&&cart[editIndex]){conf.qty=cart[editIndex].qty;cart.splice(editIndex,1);editIndex=-1}
 const existing=cart.find(c=>selectionKey(c)===selectionKey(conf));
 if(existing)existing.qty=Math.min(99,qty(existing)+qty(conf));else cart.push(conf);
 saveCart();render();showCart();toast('Build saved to your bag');
}
function orderText(items){return 'VON Atelier demo order\n'+items.map(c=>qty(c)+'× '+desc(c)+' each\nIncluded per watch: '+includedItems.map(item=>'1× '+item.name+(item.note?' ('+item.note+')':'')).join(', ')).join('\n\n')+'\nBase price reduction: −'+cents(totalSavings(items))+'\nComplimentary extras: $0.00\nShipping: $0.00\nBag total: '+cents(cartTotal(items))+'\nEach watch requires its own order and payment.'}
$('#panelContent').addEventListener('click',e=>{const t=e.target.closest('button');if(!t)return;for(const key of Object.keys(defaults)){if(t.dataset[key]){if(state[key]===t.dataset[key]&&!photoMode)return;state[key]=t.dataset[key];photoMode=false;render();return}}if(t.dataset.edit!=null)setStep(+t.dataset.edit);if(t.id==='share'){const url=new URL(location.href);url.search=new URLSearchParams(state);copyText(url.href)}});
$('#tabs').addEventListener('click',e=>{let t=e.target.closest('[data-step]');if(t)setStep(+t.dataset.step)});
$('#back').onclick=()=>setStep(step-1);
$('#next').onclick=()=>{if(step<2){setStep(step+1);return}storeBuild()};
$('#checkoutNow').onclick=()=>openCheckout([{...state,qty:1}],'single');
$('#reset').onclick=()=>{if(previewKey(state)===previewKey(defaults)&&step===0&&editIndex<0){toast('Your build is already reset');return}$('#resetConfirm').showModal()};
$('#confirmReset').onclick=()=>{$('#resetConfirm').close();state={...defaults};editIndex=-1;photoMode=false;setStep(0);toast('New build started')};
$('#zoom').onclick=()=>openInspection(photoMode?'base':'custom');
$('#bag').onclick=showCart;$('#cartClose').onclick=()=>$('#cart').close();$('#keepShopping').onclick=()=>$('#cart').close();
$('#copyOrder').onclick=()=>copyText(orderText(cart));
function checkoutBagUnit(i){const c=cart[i];if(!c)return;$('#cart').close();openCheckout([{...normalize(c),qty:1}],'bag')}
function consumeBagUnit(c){const i=cart.findIndex(x=>selectionKey(x)===selectionKey(c));if(i<0)return;if(qty(cart[i])>1)cart[i].qty--;else cart.splice(i,1);editIndex=-1;saveCart();render()}
$('#cartCheckout').onclick=()=>checkoutBagUnit(0);
$('#cartItems').addEventListener('click',e=>{let t=e.target.closest('button');if(!t)return;
 if(t.dataset.cartOne!=null){checkoutBagUnit(+t.dataset.cartOne)}
 else if(t.dataset.qty!=null){const i=+t.dataset.qty;if(!cart[i])return;cart[i].qty=Math.max(1,Math.min(99,qty(cart[i])+Number(t.dataset.delta)));saveCart();showCart('[data-qty="'+i+'"][data-delta="'+t.dataset.delta+'"]')}
 else if(t.dataset.remove!=null){cart.splice(+t.dataset.remove,1);editIndex=-1;saveCart();render();showCart()}
 else if(t.dataset.cartEdit!=null){editIndex=+t.dataset.cartEdit;state=normalize(cart[editIndex]);photoMode=false;$('#cart').close();setStep(2)}
});
$('#photoToggle').onclick=()=>{photoMode=!photoMode;updatePreview()};
render();

// Animated theme reveal. Both themes are local, and no remote resources are loaded.
function syncThemeButton(){
 const dark=document.documentElement.dataset.theme!=='light';
 $('#themeIcon').textContent=dark?'☼':'☾';
 $('#themeToggle').setAttribute('aria-label',dark?'Switch to light mode':'Switch to dark mode');
 document.querySelector('meta[name="theme-color"]').content=dark?'#111113':'#e3e3e6';
}
syncThemeButton();
let themeBusy=false;
$('#themeToggle').onclick=async e=>{
 if(themeBusy)return;
 const button=e.currentTarget,rect=button.getBoundingClientRect(),x=rect.x+rect.width/2,y=rect.y+rect.height/2;
 const theme=document.documentElement.dataset.theme==='light'?'dark':'light';
 const apply=()=>{document.documentElement.dataset.theme=theme;write('von-theme',theme);syncThemeButton()};
 if(reducedMotion.matches){apply();return}
 if(document.startViewTransition){
  themeBusy=true;
  const transition=document.startViewTransition(apply);
  try{await transition.ready;const radius=Math.hypot(Math.max(x,innerWidth-x),Math.max(y,innerHeight-y));
   await document.documentElement.animate({clipPath:['circle(0px at '+x+'px '+y+'px)','circle('+radius+'px at '+x+'px '+y+'px)']},{duration:330,easing:'cubic-bezier(.25,.75,.25,1)',pseudoElement:'::view-transition-new(root)'}).finished;
  }catch{}finally{themeBusy=false}
 }else{
  const ripple=document.createElement('span');ripple.className='theme-ripple';ripple.style.left=x+'px';ripple.style.top=y+'px';document.body.append(ripple);apply();setTimeout(()=>ripple.remove(),700);
 }
};

const legalTerms='<h3>1. Product configuration</h3><p>Choose a base watch and custom bezel and confirm the metal finish. The preview is approximate: color, stone appearance and finish may differ slightly from the supplied photographs.</p><h3>2. Price and accessories</h3><p>Prices in this concept are provisional. The listed box, cardboard cover, bag, card, manual and thank-you card are planned complimentary accessories. The G-SHOCK card does not provide a warranty. Accessory values are estimates, not former selling prices.</p><h3>3. Payment &amp; delivery</h3><p>A real order must have a confirmed configuration, sale price, delivery address and payment through the selected sales platform. Full payment is required before fulfillment. If a buyer sends less than the final order total, the partial payment will be refunded to the original payer and the order will not be fulfilled. Refunds require manual verification through the payment provider. This demo does not accept money, create shipments or collect real customer information.</p><h3>4. Returns and other policies</h3><p>Cancellation, return, refund, delivery, and warranty policies must be confirmed by the seller and the chosen sales platform before a real order is made. Nothing in this sample overrides applicable consumer rights.</p><h3>5. Privacy</h3><p>Build selections and the demo bag are kept on this browser. Do not submit real names, payment details, email addresses or shipping addresses in this prototype.</p>';
const contractTerms='<h3>Configuration agreement</h3><p>The proposed order must identify the exact base, bezel, metal finish, quantities, accessory contents and final price.</p><h3>Payment and fulfillment</h3><p>For a real order the seller must confirm availability, receive verified payment, associate it with a unique order reference, and ship to the address saved by the authorized sales platform. If less than the full amount is paid, the partial payment will be refunded to the original payer and no watch will be shipped. No actual purchase or contract is created by this demo.</p><h3>Customer acknowledgement</h3><p>The buyer reviews the final build, approximate preview notice, applicable seller policies, and order amount before paying. Final contractual terms require seller approval before launch.</p>';
const infoPages={
 proof:{title:'Reviews / Proof',body:()=>'<h3>Inspect your selected watch</h3><p>These are the supplied source photographs. The custom preview combines separate photographs; it is not proof of a finished watch.</p><div class="proof-grid selected-proof"><figure><img src="'+watchURL(get(bases,state.base))+'" alt="Selected original watch"><figcaption>Original base photo</figcaption></figure>'+(state.bezel!=='resin'?'<figure><img src="'+bezelURL(get(bezels,state.bezel),state.metal)+'" alt="Selected replacement bezel"><figcaption>Bezel photo</figcaption></figure>':'')+'</div><button class="secondary wide-button" data-view="custom">Inspect full-size photos</button><div class="proof-verified"><h3>Seller &amp; customer proof</h3><p>See the seller’s existing marketplace profile. Finished-watch photos and verified reviews for this builder have not been added yet.</p><a class="profile-link" href="'+sellerProfile+'" target="_blank" rel="noopener noreferrer">Depop · @von_sells_swag</a></div>'},
 social:{title:'Seller / Social media',body:()=>'<h3>VON Atelier</h3><p>Independent custom-watch concept. Not affiliated with CASIO.</p><a class="profile-link" href="'+sellerProfile+'" target="_blank" rel="noopener noreferrer">Depop · @von_sells_swag</a><p>Other official social profiles and a business support contact are not configured yet.</p>'},
 delivery:{title:'Shipping & returns',body:()=>'<div class="delivery-info"><h3>Shipping</h3><p>Free shipping is included in the displayed demo total. Delivery regions, dispatch time and carrier must be confirmed before launch.</p><h3>Order updates</h3><p>For a real order, a confirmation email will contain your watch details and amount paid. A tracking code is emailed after dispatch.</p><h3>Returns &amp; warranty</h3><p>The included G-SHOCK card is not a warranty. Return, cancellation and warranty terms for the modified watch are not finalized. Confirm them with the seller before ordering.</p><h3>Payment</h3><p>Pay the verified full amount through an approved merchant checkout. Underpayments will be refunded to the original payer; no watch will ship.</p><button class="secondary wide-button" data-info="terms">Read sample terms</button></div>'},
 track:{title:'Track my package',body:()=>'<p>For real orders, use the tracking number included with the order receipt. No live shipments have been created by this prototype.</p><h3>Find your carrier</h3><div class="carrier-links"><a href="https://tools.usps.com/go/TrackConfirmAction_input" target="_blank" rel="noopener">USPS</a><a href="https://www.ups.com/track" target="_blank" rel="noopener">UPS</a><a href="https://www.fedex.com/en-us/tracking.html" target="_blank" rel="noopener">FedEx</a></div>'},
 terms:{title:'Terms & conditions',body:()=>'<p><strong>Draft for review — not finalized store policy.</strong></p>'+legalTerms},
 contract:{title:'Order contract',body:()=>'<p><strong>Sample order agreement — no binding purchase is made.</strong></p>'+contractTerms},
 faq:{title:'Frequently asked questions',body:()=>[
 ['Can I change my bezel or finish?','Yes. Choose Ice or edit the selection on the review screen.'],
 ['What comes with the watch?','The six accessories shown on the review page are planned inclusions at no extra cost. The G-SHOCK card does not include a warranty.'],
 ['Does the preview match the actual watch exactly?','The preview is a photographic approximation. Stones, metal tone and dial colors may appear slightly different in person.'],
 ['Can I buy more than one watch?','Yes. Add builds to the bag, adjust quantities and use bag checkout. Checkout now is for a single current watch.'],
 ['How can I pay?','Card, Cash App, Apple Pay, Google Pay and Zelle are planned payment options. Eligible commercial payment arrangements must be confirmed before launch. No live payment or Google sign-in is connected.'],
 ['What happens if I pay less than the order total?',fullPaymentPolicy+' The refund must be manually verified and processed by the seller.'],
 ['How long does shipping take?','Dispatch estimates and eligible delivery regions are not confirmed for this prototype. Checkout displays the proposed free shipping offer.'],
 ['What about returns and the warranty?','Return eligibility and warranty terms for the modified watch must be confirmed before purchase. The included card is not a warranty.'],
 ['How do I track my order?','A real order will require a carrier tracking number provided by the seller or sales platform.']
 ].map(([q,a])=>'<details><summary>'+q+'</summary><p>'+a+'</p></details>').join('')}
};
function openInfo(key){
 const page=infoPages[key];if(!page)return;
 if($('#mobileMenu').open)$('#mobileMenu').close();
 $('#infoTitle').textContent=page.title;$('#infoContent').innerHTML=page.body();
 if(!$('#info').open)$('#info').showModal();
}
$('#menuToggle').onclick=()=>$('#mobileMenu').showModal();
document.addEventListener('click',e=>{
 if(e.target.closest('[data-reset]')){if($('#mobileMenu').open)$('#mobileMenu').close();$('#reset').click();return}
 const view=e.target.closest('[data-view]');if(view){if($('#info').open)$('#info').close();openInspection(view.dataset.view);return}
 const info=e.target.closest('[data-info]');if(info){openInfo(info.dataset.info);return}
 const close=e.target.closest('[data-close]');if(close){const dialog=document.getElementById(close.dataset.close);if(dialog?.open)dialog.close()}
});

// Product inspection: original source photos and approximate build, clearly identified.
let inspectionMode='custom';
function openInspection(mode){
 inspectionMode=mode;
 renderInspection();
 if(!$('#inspection').open)$('#inspection').showModal();
}
function renderInspection(){
 const b=get(bases,state.base),z=get(bezels,state.bezel);
 if(inspectionMode==='bezel'&&z.id==='resin')inspectionMode='base';
 const labels={custom:'Custom preview',base:'Original watch',bezel:'Bezel photo'};
 $('#inspectionContent').innerHTML='<div class="inspect-tabs" role="group" aria-label="View photos">'+['custom','base',...(z.id==='resin'?[]:['bezel'])].map(k=>'<button type="button" data-inspect="'+k+'" aria-pressed="'+(k===inspectionMode)+'">'+labels[k]+'</button>').join('')+'</div><div class="inspect-stage">'+(inspectionMode==='custom'?'<canvas id="inspectCanvas" width="760" height="900" role="img" aria-label="Approximate custom watch preview"></canvas>':'<img src="'+(inspectionMode==='base'?watchURL(b):bezelURL(z,state.metal))+'" alt="'+labels[inspectionMode]+'">')+'</div><p class="inspect-caption">'+(inspectionMode==='custom'?'Approximate composite of the selected watch and bezel.':'Supplied reference photograph, not a finished custom order.')+'</p>';
 if(inspectionMode==='custom')drawWatch($('#inspectCanvas'),state);
 $('#inspectionContent').querySelectorAll('[data-inspect]').forEach(button=>button.onclick=()=>{inspectionMode=button.dataset.inspect;renderInspection();$('#inspectionContent').querySelector('[data-inspect="'+inspectionMode+'"]').focus({preventScroll:true})});
}
let checkoutMode='',checkoutItems=[],checkoutStep=0,demoIdentity=false,shippingConfirmed=false,chosenMethod='card',accepted=false,checkoutSignature='',checkoutDone=false;
let summaryExpanded=false;
const buildURL=c=>{const u=new URL(location.href);u.search=new URLSearchParams(normalize(c));return u.href};
function openCheckout(items,mode){
 if(!Array.isArray(items)||!items.length)return;
 const next=[{...normalize(items[0]),qty:1}],signature=mode+':'+JSON.stringify(next);checkoutMode=mode;
 if(signature!==checkoutSignature||checkoutDone){checkoutItems=next;checkoutSignature=signature;checkoutStep=0;demoIdentity=false;shippingConfirmed=false;chosenMethod='card';accepted=false;checkoutDone=false;summaryExpanded=false}
 renderCheckout();if(!$('#checkout').open)$('#checkout').showModal();
}
function checkoutSummary(){
 return '<aside class="co-summary"><button class="co-mobile-toggle" id="coSummaryToggle" aria-expanded="'+summaryExpanded+'"><span>Order summary · '+checkoutItems.reduce((n,c)=>n+qty(c),0)+' '+(checkoutItems.reduce((n,c)=>n+qty(c),0)===1?'item':'items')+'</span><strong>'+cents(cartTotal(checkoutItems))+'</strong><span class="co-caret" aria-hidden="true">⌄</span></button><div class="co-summary-body '+(summaryExpanded?'expanded':'')+'"><header><h3>Order summary</h3><small>'+checkoutItems.reduce((n,c)=>n+qty(c),0)+' '+(checkoutItems.reduce((n,c)=>n+qty(c),0)===1?'item':'items')+'</small></header><div class="co-items">'+checkoutItems.map((c,i)=>'<article><div class="co-thumb"><canvas width="160" height="200" data-summary="'+i+'" role="img" aria-label="Watch preview"></canvas><span>'+qty(c)+'</span></div><div><b>'+get(bases,c.base).name+'</b><small>'+get(bezels,c.bezel).name+' · '+metalName(c)+'</small></div><strong>'+cents(total(c)*qty(c))+'</strong></article>').join('')+'</div><dl><div><dt>Before base reduction</dt><dd>'+cents(cartTotal(checkoutItems)+totalSavings(checkoutItems))+'</dd></div><div class="checkout-savings"><dt>25% off base (rounded down)</dt><dd>−'+cents(totalSavings(checkoutItems))+'</dd></div><div><dt>Accessories</dt><dd>Included</dd></div><div><dt>Shipping</dt><dd>Free</dd></div><div class="co-total"><dt>Total <small>USD</small></dt><dd>'+cents(cartTotal(checkoutItems))+'</dd></div></dl></div></aside>';
}
function bindSummary(){const t=$('#coSummaryToggle');if(t)t.onclick=()=>{summaryExpanded=!summaryExpanded;t.setAttribute('aria-expanded',summaryExpanded);$('.co-summary-body').classList.toggle('expanded',summaryExpanded)}}
const coSteps=()=>'<nav class="co-steps" aria-label="Checkout steps">'+['Account','Shipping','Payment'].map((x,i)=>'<button type="button" data-costep="'+i+'" aria-current="'+(checkoutStep===i?'step':'false')+'" '+(i===1&&!demoIdentity||i===2&&!shippingConfirmed?'disabled':'')+' class="'+(checkoutStep===i?'current':checkoutStep>i?'complete':'')+'"><span>'+(checkoutStep>i?'✓':i+1)+'</span>'+x+'</button>').join('')+'</nav>';
const coField=(label,val,wide=false)=>'<label class="'+(wide?'wide':'')+'">'+label+'<input type="text" value="'+val+'" readonly aria-readonly="true"></label>';
const coButton=(id,label)=>'<button type="button" class="co-main" id="'+id+'">'+label+' <span aria-hidden="true">→</span></button>';
function renderCheckout(){
 let main='';
 if(checkoutStep===0){
  main='<h3>Sign in</h3><p class="co-caption">Your order confirmation and tracking will go to your account email.</p><button class="co-google" id="googleDemo" disabled><b>G</b> Continue with Google</button><small class="co-note">Google sign-in is planned. No real account is required for this demo.</small>'+coButton('demoIdentity','Sign in with demo account');
 }else if(checkoutStep===1){
  main='<h3>Shipping address</h3><div class="co-address"><span>✓</span><div><b>Signed in</b><small>demo@von.example</small></div><button data-costep="0">Edit</button></div><p class="co-caption">Free shipping · sample address only.</p><div class="co-fields">'+coField('First name','Demo')+coField('Last name','Customer')+coField('Country / region','United States',true)+coField('Street address','123 Example Street',true)+coField('Apartment / unit (optional)','',true)+coField('City','Sample City',true)+coField('State','VA')+coField('ZIP code','00000')+'</div>'+coButton('shippingContinue','Continue to payment')+'<button class="co-back" data-costep="0">← Account</button>';
 }else if(checkoutStep===2){
  const price=cents(cartTotal(checkoutItems));
  main='<h3>Payment</h3><div class="co-address"><span>✓</span><div><b>Ship to Demo Customer</b><small>123 Example Street, Sample City, VA 00000</small></div><button data-costep="1">Edit</button></div><fieldset class="co-methods" aria-label="Payment method">'+[...paymentMethods].sort((a,b)=>a.id==='card'?-1:b.id==='card'?1:0).map(m=>'<label><input type="radio" name="payment" value="'+m.id+'" '+(chosenMethod===m.id?'checked':'')+'><span class="payment-mark '+m.badge+'">'+m.mark+'</span><b>'+m.name+'</b></label>').join('')+'</fieldset><div class="co-policy"><b>Pay '+price+' in full for one watch.</b><p>For multiple watches, complete a separate checkout and payment for each.</p><p>Underpayments are refunded; no watch ships.</p><p>After verified payment: confirmation email with watch image, order link and amount paid. Tracking is emailed after dispatch.</p></div><div class="co-agree"><input type="checkbox" id="agreeTerms" '+(accepted?'checked':'')+' aria-label="I have read the terms and order agreement"><span><label for="agreeTerms">I’ve read the</label> <button data-info="terms" type="button">terms</button> and <button data-info="contract" type="button">order agreement</button>.</span></div>'+coButton('payAction','Preview payment · '+price)+'<small class="co-preview-note">No money is collected in this demo.</small><button class="co-back" data-costep="1">← Shipping</button>';
 }
 $('#checkoutContent').innerHTML='<div class="co-layout"><section class="co-main-panel">'+coSteps()+main+'</section>'+checkoutSummary()+'</div>';
 bindSummary();
 document.querySelectorAll('[data-summary]').forEach(c=>drawWatch(c,checkoutItems[Number(c.dataset.summary)]));
 const pane=$('.co-main-panel');if(pane&&!reducedMotion.matches&&pane.animate)pane.animate([{opacity:.68,transform:'translateY(5px)'},{opacity:1,transform:'translateY(0)'}],{duration:190,easing:'cubic-bezier(.2,.75,.25,1)'});
 $('#checkout').scrollTop=0;
 if($('#checkout').open){const h=pane.querySelector('h3');h.tabIndex=-1;h.focus({preventScroll:true})}
 document.querySelectorAll('[data-costep]').forEach(b=>b.onclick=()=>{checkoutStep=Number(b.dataset.costep);if(checkoutStep<=1)accepted=false;renderCheckout()});
 if(checkoutStep===0)$('#demoIdentity').onclick=()=>{demoIdentity=true;checkoutStep=1;renderCheckout()};
 if(checkoutStep===1)$('#shippingContinue').onclick=()=>{shippingConfirmed=true;checkoutStep=2;renderCheckout()};
 if(checkoutStep===2){
  const refresh=()=>{$('#payAction').disabled=!(demoIdentity&&shippingConfirmed&&accepted);$('#payAction').classList.toggle('ready',!$('#payAction').disabled)};
  document.querySelectorAll('input[name=payment]').forEach(r=>r.onchange=()=>{chosenMethod=r.value});
  $('#agreeTerms').onchange=()=>{accepted=$('#agreeTerms').checked;refresh()};
  $('#payAction').onclick=simulatePayment;refresh();
 }
}
function simulatePayment(){
 if(!demoIdentity||!shippingConfirmed||!accepted||checkoutDone)return;
 checkoutDone=true;
 const reference='VON-DEMO-'+(window.crypto?.randomUUID?.().slice(0,8)||Math.random().toString(36).slice(2,10)).toUpperCase();
 const items=checkoutItems.map((c,i)=>'<article class="co-receipt-item"><canvas width="320" height="400" data-receipt="'+i+'" role="img" aria-label="Item image preview"></canvas><div><b>'+get(bases,c.base).name+'</b><small>'+get(bezels,c.bezel).name+' · '+metalName(c)+' · '+qty(c)+'×</small><a href="'+buildURL(c)+'" target="_blank" rel="noopener">View your build →</a><button disabled data-download="'+i+'">Loading item image…</button></div></article>').join('');
 $('#checkoutContent').innerHTML='<div class="co-layout"><section class="co-main-panel"><h3>Confirmation preview</h3><p class="co-caption">Example email · no payment made or email sent.</p><div class="co-receipt"><b>VON Atelier</b><small>To: demo@von.example</small><div class="co-mail"><b>Order confirmation</b><h4>Thank you for your order.</h4><p>Order '+reference+'</p>'+items+'<dl><div><dt>Example amount paid</dt><dd>'+cents(cartTotal(checkoutItems))+'</dd></div><div><dt>Payment method</dt><dd>'+get(paymentMethods,chosenMethod).name+'</dd></div><div><dt>Shipping</dt><dd>Free</dd></div><div><dt>Tracking code</dt><dd>Sent by email when shipped.</dd></div></dl></div></div><button class="co-main" data-close="checkout">Back to builder <span>→</span></button></section>'+checkoutSummary()+'</div>';
 document.querySelectorAll('[data-summary]').forEach(c=>drawWatch(c,checkoutItems[Number(c.dataset.summary)]));
 bindSummary();$('#checkout').scrollTop=0;const heading=$('#checkoutContent h3');if(heading){heading.tabIndex=-1;heading.focus({preventScroll:true})}
 document.querySelectorAll('[data-receipt]').forEach(async c=>{const index=Number(c.dataset.receipt),button=$('[data-download="'+index+'"]');const loaded=await drawWatch(c,checkoutItems[index]);if(!button?.isConnected)return;button.disabled=!loaded;button.textContent=loaded?'Download item image ↓':'Item image unavailable'});
 document.querySelectorAll('[data-download]').forEach(b=>b.onclick=()=>{const c=document.querySelector('[data-receipt="'+b.dataset.download+'"]');const a=document.createElement('a');a.href=c.toDataURL('image/png');a.download='VON-watch-preview.png';a.click()});
}
function warmAssets(){
 if(navigator.connection?.saveData||/2g|3g/.test(navigator.connection?.effectiveType||''))return;
 const list=bezels.filter(x=>x.asset&&x.id!==state.bezel).slice(0,2).map(z=>bezelURL(z,state.metal));
 const idle=window.requestIdleCallback?fn=>window.requestIdleCallback(fn,{timeout:900}):fn=>setTimeout(fn,100);
 let cursor=0;
 const batch=()=>{if(cursor>=list.length)return;const next=list.slice(cursor,cursor+2);cursor+=next.length;Promise.allSettled(next.map(loadImage)).then(()=>idle(batch))};
 idle(batch);
}
setTimeout(warmAssets,1300);

