# Resend newsletter setup

Newsletter signup, subscriber export, campaign sending, and unsubscribe are implemented. Before campaign sending can work:

1. Verify a sending domain in Resend.
2. In Supabase project settings, add these Edge Function secrets:
   - `RESEND_API_KEY`: a Resend API key with permission to send email.
   - `NEWSLETTER_FROM`: a sender such as `Piece View <updates@your-verified-domain>`.
   - `SITE_URL`: `https://piece-view.vercel.app`.
3. Deploy the `send-newsletter` and `newsletter-unsubscribe` Edge Functions.

Keep the Resend API key in Supabase secrets. Never add it to the Vite app, a checked-in `.env` file, or Git.

This setting brands newsletter campaigns only. For branded sign-in, confirmation, and password reset emails, configure the Supabase Auth SMTP sender name as `Piece View` in the project Dashboard. See [email branding setup](../EMAIL-BRANDING.md).

## Paystack checkout

Online checkout uses Paystack's hosted checkout. The secret key stays in Supabase Edge Function secrets; the browser receives only Paystack's authorization URL. The current integration is locked to test mode: all three payment functions reject non-test secret keys. Set these secrets in Supabase:

- `PAYSTACK_SECRET_KEY`: Paystack test secret key (starts with `sk_test_`). Do not use a live key for this test setup.
- `PAYSTACK_WEBHOOK_SECRET`: Optional signing secret for the timestamped `Paystack-Signature` header. Standard `x-paystack-signature` verification uses the test `PAYSTACK_SECRET_KEY`.
- `SITE_URL`: the public storefront origin, such as `https://piece-view.vercel.app`.

Apply `supabase/paystack-payments.sql`, deploy `paystack-initialize`, `paystack-verify`, and `paystack-webhook`, then set the Paystack webhook URL to `https://<project-ref>.supabase.co/functions/v1/paystack-webhook`. Enable `charge.success` and `charge.failed`. The callback verifies transactions directly with Paystack, and the webhook verifies again before updating order payment state or releasing reserved stock.

For local checkout UI testing, set `VITE_PAYSTACK_MODE=test` and `VITE_PAYSTACK_ENABLED=true` in `.env.development.local`. The current Vercel production frontend is also enabled in test mode for checkout testing. Test checkouts against the current project create order records and reserve stock; failed or unavailable initialization releases reserved stock. A successful test payment changes the order's payment state to Paid; fulfillment status remains Pending until an administrator processes the order. Do not enter real card details.

The current deployment intentionally rejects live secret keys. Going live later requires a deliberate mode change, secret configuration, and a production checkout rollout; simply replacing the test key is not enough.
