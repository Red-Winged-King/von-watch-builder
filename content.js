'use strict';
const SUPPORT_IG='https://www.instagram.com/von_sellsz/';
const SUPPORT_WA='https://wa.me/18038626415';
const contactLink=()=>'<a class="von-contact" href="'+SUPPORT_IG+'" target="_blank" rel="noopener noreferrer">Message @von_sellsz on Instagram</a><a class="von-contact" href="'+SUPPORT_WA+'" target="_blank" rel="noopener noreferrer">Message on WhatsApp</a>';
const clips=[
 {id:'clip-12',title:'Gold setting · black dial'},
 {id:'clip-13',title:'Gold setting · white dial'},
 {id:'clip-14',title:'Gold radial bezel'},
 {id:'clip-15',title:'Silver setting in sunlight'},
 {id:'clip-16',title:'Gold radial setting · white strap'},
 {id:'clip-17',title:'Gold setting · blue accents'},
 {id:'clip-18',title:'Silver setting · blue dial'},
 {id:'clip-19',title:'Silver setting · multi-color dial'},
 {id:'clip-20',title:'Silver setting · white dial'},
 {id:'work-0',title:'Black dial · indoor lighting'},
 {id:'work-1',title:'Sakura dial · close-up'},
 {id:'work-2',title:'Watch and metal presentation box'},
 {id:'work-3',title:'Gold and silver side by side'},
 {id:'work-4',title:'White watch · wrist preview'}
];
// Seller supplied these testimonials and confirmed publication permission.
// One screenshot explicitly identifies another seller and is excluded.
const testimonials=[
 {name:'J*** M.',initials:'JM',photo:'assets/proof/review-jm.webp',quote:'Bro this watch is actually crazy in person 😭 pictures don\'t even do it justice'},
 {name:'L*** T.',initials:'LT',photo:'assets/proof/review-lt.webp',quote:'seen this on the page, so i copped the same one shi is fire icl'},
 {name:'N*** D.',initials:'ND',photo:'assets/proof/review-nd.webp',quote:'First time ordering from here and I\'m impressed. The watch looks insane'},
 {name:'M*** J.',initials:'MJ',photo:'assets/proof/review-mj.webp',quote:'GRA Certified Moissanite fr this shines so much',note:'Feedback on a reported moissanite watch. The current builder does not offer moissanite or claim certification.'},
 {name:'A*** P.',initials:'AP',photo:'assets/proof/review-ap.webp',quote:'Lowkey one of my favourite purchases this year. Looks even better than I expected'}
];
const FAQ_GROUPS=[
 ['Choosing your watch',[
 ['What am I buying?','A custom configuration of a GA-2100-style G-SHOCK base with either its original resin bezel or an optional replacement iced bezel. VON Atelier is independent from CASIO. The preview is a concept; final product availability is confirmed before payment.'],
 ['How do I build a watch?','Choose your base, select an original or iced bezel, pick silver, yellow gold or rose gold where applicable, then review the build. Save it to your bag or choose Contact to pay.'],
 ['What’s the difference between a colour watch and a preset?','A colour watch has a standard colour dial and strap; a preset has a pre-designed dial. The current builder offers 12 supplied preset designs. Available choices are shown in the Base tab.'],
 ['Can I put a preset dial on a different base?','Not in the current builder. Choose from the listed base and dial combinations. Message us if you want to ask about a different combination.'],
 ['What comes free with my watch?','The planned package includes one metal box, cardboard cover, CASIO G-SHOCK bag, G-SHOCK card (not a warranty), manual and thank-you card per watch. Check your review page for the full package.'],
 ['Will my watch match the preview?','The preview is an approximate photo composite. Stones, metal tone, dial colour and reflections can differ in person. See the supplied watch clips for real-life appearance examples.'],
 ['Where is my watch made and shipped from?','Choose the USA or Korea collection. Korea offers 160 reference designs; confirm the exact item and availability with VON. Shipping origin is not the same as manufacturing origin. Ask VON about the selected watch before ordering.'],
 ['Where can I see real customer watches?','Open Reviews / Proof for seller-supplied watch footage and anonymized customer feedback. The clips show examples, not necessarily the exact configuration you select.']
 ]],
 ['Stones and pricing',[
 ['How much is a finished watch?','Every base watch has a permanent 25% price reduction from the previous $99 builder price, rounded down to a whole dollar. Current catalog prices are $74 original resin, $143 with Bussdown or Thorn ice, and $153 with Spike, AK, Heart or Cross. Metal finishes add $0. Final taxes, availability and total must be confirmed before a real payment.'],
 ['How much more is moissanite?','Moissanite is not a selectable upgrade in this builder. No moissanite upgrade price is set. Contact VON if you want to discuss a different configuration.'],
 ['Are the stones diamonds?','No diamond or gemstone certification is claimed in the current builder. The iced bezel is a decorative replacement; ask the seller for verified material specifications before purchasing.'],
 ['Which stone should I choose?','The current builder does not offer a separate stone material selector. Choose the design and metal finish based on the photos and clips.'],
 ['Does the bezel style change the price?','Yes. Original resin is included. Bussdown and Thorn add $69; Spike, AK, Heart and Cross add $79. Silver, yellow gold and rose gold add $0.'],
 ['Why does CH look silver when I select gold?','The Cross bezel reference photo has silvery-looking stone fields and colored metal accents. Lighting and the selected finish can affect the appearance; inspect the supplied photo rather than relying on the composite alone.'],
 ['Can I see the price in euros or Canadian dollars?','Prices are listed in US dollars. US shipping only.']
 ]],
 ['Bag and ordering',[
 ['Can I change a watch in my cart?','Yes. Open the bag and choose Edit for the watch, adjust its options and save the updated build. A submitted order must be changed through support.'],
 ['How do I order two different watches?','Add each build to your bag. Select Contact beside a saved watch to share that build with VON. Repeat for each watch you want to discuss.'],
 ['Can I share my design before paying?','Yes. On Review, use Copy shareable build link. It contains build selections only, not account or address information.'],
 ['Where do I use a discount code?','No code is needed. The 25% base-price reduction, complimentary accessories and free US shipping are already reflected in the build total.'],
 ['Who handles my payment?','This preview does not take payments. Contact VON on Instagram or WhatsApp for ordering information.'],
 ['How do I know my order went through?','Contact VON directly for confirmation. This preview does not create or store orders.']
 ]],
 ['Shipping and tracking',[
 ['When will my watch ship?','Dispatch timing is not promised until inventory and the delivery policy are confirmed. Shipping begins after the seller verifies the full payment.'],
 ['How do I track my package?','Message VON on Instagram or WhatsApp with your order reference to request your carrier tracking link.'],
 ['Will I see the finished watch before it ships?','A finished-watch photo is not automatically guaranteed. Ask the seller on Instagram before your order is dispatched if you want a photo.'],
 ['What does shipping cost and how long does it take?','Shipping to the US is free from both the USA and Korea. Korea shipments may take longer. Ask VON for the carrier and expected delivery time.'],
 ['Do you ship to Europe?','No. Shipping is available within the United States only.'],
 ['Will I owe import duties?','No international checkout is currently offered. Any applicable charges will need confirmation before ordering.'],
 ['Is my parcel insured? Do I need to sign?','Insurance and signature confirmation depend on the chosen shipping service. These have not been finalized; ask the seller before paying.'],
 ['What if my order hasn’t shipped?','Message VON on Instagram or WhatsApp with your order reference for an update.'],
 ['What if the parcel is missing?','Check the carrier tracking link and delivery details. Contact VON with the order reference; do not post your address publicly.']
 ]],
 ['Changes, returns and support',[
 ['Can I change or cancel after paying?','Contact VON promptly with your order reference. Changes and cancellation depend on order status and the finalized policy; this prototype does not promise a cancellation window.'],
 ['Can I return a watch if I change my mind?','Return eligibility has not yet been finalized. Review the actual seller policy before paying. Applicable consumer rights still apply.'],
 ['What should I do when my package arrives?','Inspect the watch, accessories and packaging. Keep them and take clear photos if anything looks wrong. Contact support with your order reference.'],
 ['What if my watch arrives damaged?','Take photos of the damage and packaging and contact VON promptly with your order reference. The seller will review the issue and applicable policy.'],
 ['What if I receive the wrong watch or find a defect?','Compare the item with your saved order configuration and message the seller with photographs and your order reference.'],
 ['Does the original warranty still apply?','Custom modifications may affect the manufacturer warranty. The included G-SHOCK card does not itself provide a warranty; confirm coverage before buying.'],
 ['How can I reach someone about my order?','Message @von_sellsz on Instagram or +1 (803) 862-6415 on WhatsApp with your order reference. Do not send passwords, payment-card details or your full shipping address via public comments.']
 ]]
];
function loadWatchClip(video,clip){
 video.pause();video.poster='assets/proof/'+clip.id+'.webp';video.muted=true;
 const webm=document.createElement('source'),mp4=document.createElement('source');
 webm.src='assets/proof/'+clip.id+'.webm';webm.type='video/webm';
 mp4.src='assets/proof/'+clip.id+'.mp4';mp4.type='video/mp4';
 video.removeAttribute('src');video.replaceChildren(webm,mp4);video.load();
}
function showClip(id){
 const clip=clips.find(c=>c.id===id);if(!clip)return;
 const d=$('#clipDialog'),video=$('#clipVideo');$('#clipTitle').textContent=clip.title;
 $('#checkoutMiniVideo')?.pause();
 loadWatchClip(video,clip);if(!d.open)d.showModal();
 video.play().catch(()=>{});
}
$('#clipDialog').addEventListener('close',()=>{const v=$('#clipVideo');v.pause();v.removeAttribute('src');v.replaceChildren();v.load()});
document.addEventListener('click',e=>{
 const clip=e.target.closest('[data-clip]');if(clip){showClip(clip.dataset.clip);return}
 const category=e.target.closest('[data-faq-category]');if(category){const target=document.getElementById('faq-'+category.dataset.faqCategory);target?.scrollIntoView({behavior:reducedMotion.matches?'auto':'smooth',block:'start'});target?.querySelector('summary')?.focus({preventScroll:true})}
});
const reviewCard=t=>'<article class="von-review"><div class="review-person"><img class="review-avatar review-photo" src="'+t.photo+'" alt="Watch photo supplied with this review" loading="lazy" decoding="async"><div><strong>'+t.name+'</strong><small>Customer feedback</small></div><span class="review-stars" aria-label="5 out of 5 stars">★★★★★</span></div><blockquote>“'+t.quote+'”</blockquote>'+(t.note?'<small class="review-context">'+t.note+'</small>':'')+'</article>';
infoPages.proof.body=()=>'<section class="proof-feature proof-reviews"><h3>Customer reviews</h3><p>Seller-supplied feedback; names masked. Purchase verification has not been independently checked.</p><div class="von-testimonials">'+testimonials.map(reviewCard).join('')+'</div></section><section class="proof-feature"><h3>Watch footage <span class="clip-count">'+clips.length+' clips</span></h3><p>Real-life appearance examples — not exact previews of your build.</p><div class="proof-video-grid">'+clips.map(c=>'<button class="proof-video-card" data-clip="'+c.id+'" aria-label="Play '+c.title+'"><img src="assets/proof/'+c.id+'.webp" loading="lazy" decoding="async" alt=""><span class="video-play" aria-hidden="true">▶</span><span class="video-title">'+c.title+'</span></button>').join('')+'</div></section><section class="proof-feature"><h3>Inspect your configuration</h3><div class="proof-grid selected-proof"><figure><img src="'+watchURL(get(bases,state.base))+'" alt="Selected watch reference"><figcaption>'+(sourceOf(state)==='korea'?'Studio reference preview':'Original base photo')+'</figcaption></figure>'+(state.bezel!=='resin'?'<figure><img src="'+bezelURL(get(bezels,state.bezel),state.metal)+'" alt="Replacement bezel"><figcaption>Bezel photo</figcaption></figure>':'')+'</div><button class="secondary wide-button" data-view="custom">Inspect full-size photos</button></section><div class="proof-verified"><h3>Have a question about a watch?</h3>'+contactLink()+'<a class="profile-link" href="'+sellerProfile+'" target="_blank" rel="noopener noreferrer">Depop · @von_sells_swag</a></div>';
infoPages.faq.title='FAQ';
infoPages.faq.body=()=>'<p class="faq-intro">From picking a bezel to opening your package.</p><div class="faq-nav" aria-label="FAQ categories">'+FAQ_GROUPS.map(([title],i)=>'<button data-faq-category="'+i+'">'+title+'</button>').join('')+'</div>'+FAQ_GROUPS.map(([title,qa],i)=>'<section class="faq-group" id="faq-'+i+'"><h3>'+title+'</h3>'+qa.map(([q,a])=>'<details><summary>'+q+'</summary><p>'+a+'</p></details>').join('')+'</section>').join('')+'<div class="faq-contact"><h3>Still have questions?</h3>'+contactLink()+'</div>';
infoPages.social.body=()=>'<h3>VON Atelier</h3><p>Independent custom-watch concept. Not affiliated with CASIO.</p>'+contactLink()+'<a class="profile-link" href="'+sellerProfile+'" target="_blank" rel="noopener noreferrer">Depop · @von_sells_swag</a><p>For order support, include your order reference in your direct message.</p>';
infoPages.delivery.body=()=>'<div class="delivery-info"><h3>United States delivery</h3><p>Free shipping to the USA. Choose from the USA and Korea collections. Korea shipments may take longer. Message VON to confirm the carrier and delivery estimate.</p><h3>Order updates</h3><p>Message VON with your order reference to get a tracking link or order update.</p><h3>Changes, returns &amp; warranty</h3><p>Return and cancellation policies are not finalized. The included G-SHOCK card is not a warranty.</p>'+contactLink()+'<button class="secondary wide-button" data-info="terms">Read sample terms</button></div>';
