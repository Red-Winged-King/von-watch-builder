# VON Watch Orders — production setup (not enabled)

A dedicated Supabase free-tier project has been created and the first through third migrations applied. The authorized seller email was inserted privately by the database operator, not in source. The project contains no real orders. The public GitHub Pages site is a nontransactional prototype and must stay that way. GitHub Pages terms: https://docs.github.com/en/site-policy/github-terms/github-terms-for-additional-products-and-features#pages

## 1. Set up the production host and OAuth

- Choose an HTTPS host that explicitly supports your commercial storefront and add its exact origin to `store-config.js` as `productionOrigin` in the **production** build. Leave the GitHub Pages copy blank.
- Supabase project dashboard: https://supabase.com/dashboard/project/nxephlgfocxslidafsnb
- Configure a Google Cloud OAuth web client. Use the callback `https://nxephlgfocxslidafsnb.supabase.co/auth/v1/callback` as its authorized redirect URI. Add the production HTTPS origin to the authorized JavaScript origins as appropriate.
- Set up the approved OAuth consent screen and privacy policy. Put the Google client ID and client secret in Supabase Auth > Providers > Google, not in this repo or chat. Set the Supabase Auth Site URL to the production store; allowlist the exact redirect URL(s) for the application's `?after=checkout` / `?after=orders` return flow. Restrict other auth methods if not needed.
- Before launch, validate with the seller's Google account and two separate test customers. Verify the actual Google identity payload has verified email and that users cannot read one another's orders or screenshots.
- Production build: bundle and pin a reviewed Supabase SDK; add suitable security headers including CSP, frame protection and strict referrer policy. Confirm Google session behavior and review retention/deletion policies for order and proof records. Restrict admin access and keep the merchant and seller accounts protected by MFA.

Google setup: https://supabase.com/docs/guides/auth/social-login/auth-google

## 2. Payment setup

- Use a merchant payment provider and business receiving arrangement for which the account holder is eligible. Personal Cash App no-account payment links are not suitable for this store. Confirm merchant availability of Cash App Pay, card/Apple Pay/Google Pay, and Zelle business with the provider; display only methods that are approved, activated and tested.
- Confirm final sales prices, taxes, delivery timing, whether shipping is free and return/refund policy. The current server quote assumes no extra shipping/tax; do not open checkout until the legally required final totals are handled. The current one-watch totals are $74, $143 and $153 after a 25% reduction rounded down to the nearest whole dollar from the previous $99 builder base. Ice prices are unchanged. The database only permits one watch per order. Repeat the order and payment for additional watches.
- Populate `von_private.payment_links` in the private database with the exact, verified commercial URLs and matching cents (see PAYMENT_LINKS.md). Methods: `merchant_card`, `merchant_cashapp`, `merchant_wallet`, `zelle`. A method must have an active approved HTTPS payment URL for that total. QR images or informal transfers do not automatically verify a payment.
- Order creation requires a verified Google identity, server-priced configuration, US shipping address, current terms and active exact-amount merchant option; the server rejects unauthorized writes.
- Never approve solely based on a customer screenshot, Cash App username, or customer email. Verify the actual settled merchant transaction, exact amount and transaction reference. Refund a verified underpayment to its original payment source; do not ship until paid.
- Automating payment verification, refunds or emails requires a separate trusted integration. Current seller controls are manual.

## 3. Launch gate

Before enabling, test Google sign-in, account isolation, screenshot upload, rejection of partial payment, seller-only update, shipment tracking and separate customer sessions, on the production hostname. Confirm permitted product claims, final policies, taxes and customer data retention. Set approved terms version and policies in `public.von_store_settings`. Only after successful tests and authorization, set `checkout_enabled=true` in that row. Change it back to false if you must stop taking orders.

## 4. Seller workflow

1. Sign in with the privately authorized Google email. My orders displays Seller dashboard only for this verified identity.
2. Open the order, check its configured watch(s), private shipping address and redacted screenshot; verify the actual transaction in your merchant dashboard.
3. Enter the exact amount received and unique merchant reference to mark payment verified. Prepare and ship only after verification.
4. Enter the carrier and tracking code, then save Shipped. The customer can view the status and click the carrier link from Recent orders or Track package.
5. Use the order email draft to compose a message in your mail app. Review and send it yourself. No automatic email is currently sent.

No customer personal details, seller email, secret keys, merchant links or real screenshots should be committed to public GitHub. The static demonstration cannot create a real order.
