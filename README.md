# VON Atelier — Watch Builder V12 (comparison prototype)

A self-contained responsive website concept using the supplied G-SHOCK photos and bezel assets. No npm or build step required for the static preview. Production order code is included but gated off.

## Run the prototype
Open index.html or serve the folder over HTTP. Asset URLs are relative. The archive can be used as a static GitHub Pages project demonstration: upload its contents, including the entire assets directory and .nojekyll. **Do not use GitHub Pages for a live ecommerce business, payment processing, or collecting customer information.** See https://docs.github.com/en/site-policy/github-terms/github-terms-for-additional-products-and-features#pages.

## Version 6
- Warm dark theme by default and muted light theme, with circular reveal where View Transitions are available; reduced-motion settings respected and a lightweight fallback provided.
- Gold spike bezel in VON logo, animated navigation, responsive mobile navigation, actual photo preview and running itemized price summary.
- Base / Ice / Review, 12 watches, 18 bezels, 216 custom combinations and 12 original watches.
- Persistent local bag, quantity controls, removal, editing, duplicate grouping, correct totals; one-watch Checkout now does not change the bag.
- Reviews/proof, social, carrier tracking links, draft terms and nonbinding agreement, FAQ.
- Six included accessories with replaceable icons and illustrative $19 estimated combined value; free shipping display, no additional amount for extras.
- Checkout demonstration: current watch or whole bag, demo account, four planned payment-method choices (Cash App, Apple Pay, Google Pay, Zelle), exact-payment/refund policy, terms acknowledgement, animated enabled action and unique demo order reference. No production sign-in, payments, payment requests, shipping, or personal-data entry.
- Watch assets are layered using calibrated canvas composition; lightweight idle float and transitions avoid continuous canvas drawing.

## Before production launch
1. Choose ecommerce-capable hosting and a sales platform. A GitHub Pages prototype must remain nontransactional.
2. Confirm product authenticity, actual fit, inventory, pricing, included items, real shipping offer, returns and refunds, and terms. The G-SHOCK card does not include a warranty. Estimated accessory values are not previous selling prices.
3. Add verified customer reviews/photos and authorized social profile URLs. Do not fabricate proof.
4. For confirmed merchant payments, use an eligible commercial checkout. Cash App’s ordinary no-account payment-link sender terms restrict that flow to personal non-commercial payments, even though Apple Pay and Google Pay are technically supported there. Do not use ordinary personal links for business sales. Square Payment Links is an example of commercial checkout supporting Cash App Pay, Apple Pay and Google Pay, subject to eligibility and setup. Zelle business receiving depends on the financial institution. No provider account or live payment link is configured in this project.
5. On an ecommerce-capable host, use a secure order backend: unique order IDs, verified payment status, delivery address and contact details, payment reference, inventory and fulfillment status. Never mark orders paid from a customer-entered name alone. Confirm eligibility and approved payment integration. If an underpayment is received, do not fulfill; verify and refund the partial amount to the original payer through the provider. This is a proposed manually enforced policy, not an automatic refund system. See PAYMENT_LINKS.md for current catalog amounts.
6. For Google authentication, configure Google OAuth and a secure hosted backend with appropriate access control (e.g. Supabase). No secret or service-role keys belong in public assets. V10 includes the public Supabase project URL and publishable key, not OAuth secrets.
7. The demo does not collect customer identifiers, personal details, payments, or orders. Only build choices, bag quantities and theme are saved locally.

G-SHOCK and CASIO are their respective owners’ trademarks. Independent concept builder, not affiliated with CASIO. 

## Version 7
- Neutral black/white and red-accent design. Three required checkout stages: account, shipping, payment. Responsive order summary with composed watch images.
- The shipping address and identity are fictional, read-only demonstration data. Google sign-in is intentionally disabled pending production integration.
- Five planned payment methods, simplified exact-payment/refund explanation, terms gate, and a sample confirmation email with build and downloadable image links. Tracking is emailed after shipment. No payment is taken, real order is created, or email is sent.

## Version 8 — trust and conversion UX
- Mobile-first compact preview, accessible price breakdown, visibly optional ice, product proof and shipping/returns shortcuts. Added an enlarged photo inspector for the selected base, bezel and approximate custom build.
- Neutral grayscale light theme, persisting theme preference, improved next-action contrast and touch controls, restrained motion and loading feedback. Autoplay ambient motion pauses under dialogs and when offscreen.
- Full-size watch and cross source photos converted to lossless WebP with zero differing pixels in comparisons. Lightweight grid thumbnails and targeted idle prefetch reduce initial asset demands. Preserve the original V7 archive if original PNG format is needed.
- Mobile checkout summary stays accessible above each stage; payment defaults to card, terms links don't accidentally toggle acceptance, and closing checkout no longer resets the same build during the current page session.
- Depop link uses the owner's previously supplied username; confirm that it is the intended profile. No live rating, sales count, or customer testimonials are asserted.
- See CONVERSION_AUDIT.md for browser test results, conversion hypotheses and launch blockers. The site is still a nontransactional proof of concept.

## Version 9 — GitHub release candidate
- Fail-safe preview loading with a retry button and clear previous-build warning instead of a blank or incorrect newly selected preview. Stale renders are discarded, and switching preserves the most recent successful image.
- Reset confirmation preserves the cart. Copy actions provide a manual fallback and modal-local feedback. A cart modified in another tab is refreshed, and a stale bag checkout is closed before continuing.
- Reconfirm terms after navigating back into checkout account/shipping, differentiate single and bag checkout sessions, and disable image downloads until their canvas is ready.
- Added explicit dialog names, focus management and shorter theme reveal. All assets are local. Publish only as a static demonstration; the checkout will not transmit personal information or take payment.

### V9.1 deployment polish
- Step changes scroll to the document top so the desktop sticky tabs never hide the next step heading. The same behavior applies on small screens.


## Version 10 — order and proof workflow

- Seven seller-supplied watch videos with lazy-loaded posters, muted playback in a modal and WebM/MP4 compatibility; five masked customer review excerpts; all 37 FAQ questions.
- Instagram support is @von_sellsz. United States-only shipping design.
- My orders and tracking dashboard, sample checkout, sample seller inbox, review, approval and carrier tracking. The public Pages version uses only fictional data saved on the visitor's device.
- A separate Supabase project has the database schema, private screenshot bucket and restricted seller role installed. Real Google OAuth, orders, private image uploads and fulfillment need a properly configured production store, approved payment links and policies. The real checkout is intentionally disabled.
- See backend/SETUP.md for activation and privacy checks; see PAYMENT_LINKS.md for the three one-watch amounts. No real payment, email, or personal information is collected in the Pages preview.

## Version 11 — permanent base-price reduction
- All base watches reduced from the previous builder price of $99 to $74.25 (25% reduction). Ice prices remain unchanged. New totals: $74.25, $143.25, $153.25.
- The bag can retain multiple watches; each checkout creates exactly one watch order. After the bag order is submitted, one matching watch is removed, and the remaining watches can be checked out independently.
- Production database migration enforces one watch and three permitted order amounts. Checkout remains disabled until production setup.

## Version 12 — whole-dollar pricing
- Round the 25% discounted base price of $74.25 down to $74. The three one-watch payment amounts are now $74, $143 and $153. Savings shown are $25 per watch.
