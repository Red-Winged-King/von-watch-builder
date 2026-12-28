# VON Atelier V8 — Skeptical shopper audit
Date: December 27, 2026. This is a simulated customer journey and browser QA, not a measured real-world conversion experiment.

## What made me hesitate in V7

| Shopper objection | Priority | V8 response | What still needs real information |
|---|---|---|---|
| Is this actually the watch I will receive, or a generic render? | Critical | Three-view inspector: exact selected base reference, selected bezel reference, approximate composite. Honest preview label. Product proof is available before checkout. | Actual finished-build photos, wrist photos/videos, details of the materials and authenticity evidence. |
| Can I trust the seller? | Critical | Seller information and user-supplied Depop handle, plus accessible photo proof. No invented ratings, reviews, purchases or trust badges. | Confirm the seller profile URL, business contact, and verified customer testimonials/photos with consent. |
| Will there be extra fees? | High | Clear $99 base, optional ice, same running total, included accessories and shipping. Mobile checkout total is visible at the top and expandible. | Confirm tax, final prices, shipping regions, and merchant fees before launch. |
| When will the watch arrive? What if it arrives damaged or wrong? | Critical | Shipping/returns and questions before purchase, tracking workflow, no invented promised delivery date or warranty. | Actual fulfillment lead time, shipping region, cancellation/return/damage policy and applicable warranty. |
| Is this a real payment checkout? | Critical | Demo explicitly labeled. Card first, payment choice, full-payment explanation, terms gate, receipt preview, no real data collection. | Approved commercial payment provider, secure orders, verified merchant settlement, data protection, Google auth, actual email and shipping notifications. |
| Why is the site so tall on a small phone? | High | Compact preview with expanded price details on request, side-by-side mini-preview at short heights, prominent next action, mobile summary above checkout steps. | Check on actual iOS Safari and Android devices when available. |
| Why did my payment flow reset when I closed a dialog? | High | Same-build checkout resumes within the page session; opening terms doesn't change consent. Changed build starts a fresh checkout. | Secure authenticated order draft persistence in production. |
| Is this site too slow or overanimated? | High | Full-size original PNGs converted to lossless WebP, thumbnail grid, limited idle prefetch, compositor-only transform/opacity transitions, pause ambient motion off-screen or under dialogs; reduced motion respected. | Test real network conditions and measure Core Web Vitals on actual traffic. |

## Browser QA observed
- Desktop 1348px-wide browser: first impression, source photo inspector in three modes, proof panel, add to bag, quantity +1, correct $356 subtotal for 2 × $178, cart checkout, theme switch and persisted theme after reload, reset, remove test item, empty bag.
- 390 × 844 CSS viewport in a browser iframe: select white base, switch Spike → Cross → gold; $178 total verified; photo/price selections shown; checkout order summary expanded; account and shipping; payment selection Apple Pay; terms requirement; terms overlay; close and resume checkout; receipt with exact build, price, method, image link and tracking status.
- 320 × 568 CSS viewport in a browser iframe: original resin $99, no finish selection required, demo account and address, scrollable methods and terms, select Zelle, enabled payment preview, $99 receipt and order link. Revised compact side-by-side watch preview inspected in dark/light design context.
- Found and fixed cropped product photo viewer and excessive mobile preview height. No full real-device performance benchmark, real payment, real email, or conversion rate measurement.
- Photo conversion verified using pixel comparisons on all 15 converted full-size source images: zero differing pixels. Full photos remain the same proportions. Small thumbnail copies are for the selection grid only. V7 retained the original PNGs.
- Static validation: JavaScript parses; all model/finish assets exist; no mandatory external runtime dependency.

## Launch blockers — in order
1. Upload authentic photos of representative completed watches in natural light, on wrist, and boxed; show dial and side/back details. Provide proof of authenticity and describe the aftermarket bezel accurately, including stone and metal specifications.
2. Add actual verified marketplace reviews (with permission if reusing content), current shop profile, a customer support email and response expectations. Do not fabricate sales counts, reviews, testimonials or badges.
3. Confirm delivery time, shipping area, tax, cancellations, returns, damage handling and warranty. Avoid invented guaranteed shipping or protection promises. 
4. Use ecommerce-capable hosting and an eligible commercial payment integration. Connect Google identity, secure shipping data, server-side price validation, verified payment events, order records, email and fulfillment. Never ship based solely on a customer-entered payment name. The demo is not suitable for accepting payments.
5. Invite real consenting test shoppers to complete a prototype task, ask what they would need before buying, then pilot real checkout on approved infrastructure. Record only appropriate privacy-preserving analytics.

## Suggested genuine conversion tests
- Measure visits → chosen base → chosen ice → review → checkout start → verified successful payment. Conversion rate = verified purchases / unique eligible sessions; compare same traffic sources.
- Compare visible product proof before checkout versus proof only on the review page; measure proof engagement and checkout starts, with real photos in both variants.
- Test a collapsed vs expanded mobile price breakdown; monitor step completion and accidental navigation.
- Test card-first vs supported wallet-first payment ordering after a real merchant integration is approved; do not hide other options.
- Measure abandonment from account creation; test optional account creation only if the owner agrees and secure hosted checkout can still collect/verify the necessary information.
- Use a real device, reduced motion, slow network, keyboard-only navigation, and multiple carts. Stop changes that introduce price inconsistencies, unreadable labels, or obscured checkout controls. No estimate of conversion lift is claimed.

## V9 regression checks (December 27, 2026)
- Checked all 49 uploaded asset blobs against the local Git object hashes; no differences. GitHub Pages initial build/deploy completed successfully. Opened the actual HTTPS site and selected Sakura → Cross → Yellow gold; watch displayed and total was $178 with no broken loaded images or horizontal overflow.
- Rapid base switches, metal changes, and review total: passed. Desktop bag save, modal toast and reset confirmation: passed. Cross-tab quantity change synchronized to desktop and both mobile iframes ($356 for two $178 builds).
- Single-watch demo checkout remained $178 even with two watches in the bag. Checkbox required before preview payment, and navigating back to shipping required a fresh acknowledgement. Confirmation preview displayed item image, correct amount and demo reference.
- 390×844 and 320×568 mobile iframe checks: builder and checkout accessible, no clipping of the payment choices in their scrollable view.
- Public-site desktop step navigation revealed a heading partially hidden behind sticky tabs. Corrected V9.1 scroll target to top.
- Remaining barriers: real buyer proof, verified delivery/return terms, authorized payments and account/order backend, and representative real-customer analytics and A/B testing. No measured conversion improvement is claimed.

- Temporarily removed a photo only from the QA server: previous preview remained visible, dimmed, with a clear warning and retry control. After restoring the photo, the preview reloaded correctly. Verified the V9.1 desktop heading was below sticky tabs with the header at the top.


## V10 checks
- Desktop browser: seven footage cards; clip 13 initially failed H.264 playback, then loaded and played muted at 360×640 in WebM fallback. MP4 retained for compatible devices.
- All 37 FAQ dropdowns present; first expands. Five privacy-masked review excerpts displayed; the explicitly other-brand reference was excluded.
- Complete sample account → sample US address → terms-gated payment → example proof → order pending review → seller verifies exact $168 → shipped with fictional USPS tracking → customer tracking displays shipped status and example code.
- 390 px and 320 px responsive frames reviewed; header menu, builder preview, checkout and review/proof content displayed. No real customer details were entered.
- Backend checks: checkout remains false; no order rows; one authorized seller; private proof bucket; anonymous order SELECT and order-create EXECUTE denied; direct authenticated insert denied; owner/seller RLS policy present. Advisor reported two informational notices for intentionally private, deny-all tables.
- Production sign-in, live merchant payments, live image uploads, real-world tracking and email delivery not end-to-end tested; remain disabled on the public prototype.

## V11 pricing and checkout checks
- All 12 base options display $74.25 after the actual 25% base-price reduction. Verified $74.25 original resin, $143.25 Bussdown, and $153.25 Spike.
- Two premium watches in bag: $306.50 bag total. Checkout one: $153.25 with $24.75 base reduction. Sample proof creates one record, removes one watch, and leaves the second watch in the bag. Second checkout produces a distinct order reference and $153.25 total.
- Inspected 390 px and 320 px layouts with new labels and prices.
- Applied backend migration with zero existing orders/links. Verified checkout remains disabled, max_items=1, order price constraints accept only 7425/14325/15325 cents, and one-watch quantity constraint. No real payment was made.

## V12 whole-dollar pricing
- Tested all 252 base / bezel / metal combinations; only $74, $143, $153 totals are possible, with $25 base savings. One-watch checkout logic remains unchanged.
- Updated backend allowed link/order amounts to 7400, 14300, 15300 cents. Live checkout remains disabled.

## V13 — photo-first mobile studio
- Reallocated mobile height to the actual watch canvas (43% of small viewport for the stage; 39% on short screens), sticky under a compact header, with only two edit chips below it.
- Neutral primary/selected controls, no pulsing glow or particles; retained decoded-photo transitions, quiet idle motion, and reduced-motion handling.
- Two-column dial choices with compact names, finish selection ahead of bezel choices, one-row mobile review actions, included accessories accordioned, and a full-height navigation sheet.
- Removed redundant proof/shipping/FAQ shortcut row (all destinations remain in navigation). Previous base price is crossed out and free shipping has a truck icon.
- QA: 390×844 and 320×640 browser viewport isolation; tested dial and ice steps, gold selection, price, review, single-watch demo checkout, cart, navigation. Payment/OAuth activation remains unchanged.

## V14 — larger iPhone webview preview
- Removed mobile preview disclaimer from the stage outright; preserved it in Review and on desktop. The mobile intro copy and proof shortcut remain hidden.
- Increased the mobile stage to approximately 48% of the visible viewport, removed canvas inset and reclaimed the disclaimer row. Added short-webview guardrails to keep options scrollable.
- Theme icon is monochrome text instead of an emoji-prone sun glyph. Prior V13 price, free shipping and checkout refinements retained.
- Checked the 390×640 in-app browser-size viewport as well as 390×844 and 320×640. Selected a white base and rose-gold finish, scrolled through options with the preview pinned, and verified the light-mode reveal and compact footer.

## V15
- Three dial choices per row in the mobile grid, with watch thumbnails above compact labels; the desktop grid, large preview and checkout behavior are unchanged.

## V16 — public contact preview
- Replaced the simulated sign-in, payment and tracking screens with direct contact inquiries. No accounts, addresses, payment photos, or orders are collected on GitHub Pages. The approved-origin production gate and backend code stay intact.
- Added the free US shipping ticker with a reduced-motion fallback. Preserved three dial options per mobile row.
- Review and bag now show one selected watch in a concise inquiry dialog, with its approximate preview, price and copyable build link. Instagram and WhatsApp are provided as contact channels; no payment or order placement occurs on this site.

## V17 — motion and proof near the contact action
- Contact-to-pay is an inquiry CTA, not an on-site payment link. Red accents, a rotating supplied-review halo (pause supported), and one muted mini-player are limited to the open contact dialog; all video playback stops when closed or hidden. Reduced-motion and data-saver visitors can opt in to playback.
- All 14 unique supplied clips are included as compressed silent video. The two duplicate Drive files were confirmed by matching SHA-256 checksums. Reviews precede footage and each clip launches a small player.
- Footer, review, and inquiry discounts show the actual $25 base saving for builds over $100, otherwise “25% off base”. Free US shipping remains visible.
