# Resend newsletter setup

Newsletter signup is double opt-in: the storefront footer calls `newsletter-subscribe`, which stores the address as *pending* and emails a confirmation link, and `newsletter-confirm` marks it confirmed when the link is opened. Only confirmed, still-subscribed addresses ever receive a campaign. Subscriber export, campaign sending and unsubscribe live in the admin Marketing tab.

Before any of that can send mail:

1. Verify a sending domain in Resend.
2. In Supabase project settings, add these Edge Function secrets:
   - `RESEND_API_KEY`: a Resend API key with permission to send email.
   - `NEWSLETTER_FROM`: a sender such as `Piece View <updates@your-verified-domain>`.
   - `SITE_URL`: `https://piece-view.vercel.app`.
3. Deploy the `newsletter-subscribe`, `newsletter-confirm`, `newsletter-unsubscribe` and `send-newsletter` Edge Functions.
4. Apply `supabase/migrations/20261210120000_newsletter_double_opt_in.sql` (adds `confirmed_at`, `confirm_token`, the per-connection signup cap and retires the old public `subscribe_to_newsletter` RPC).

Until `RESEND_API_KEY` and `NEWSLETTER_FROM` exist, `newsletter-subscribe` answers `503` and the footer says signup is unavailable rather than promising an email that cannot be sent. Addresses collected before the double opt-in migration were backfilled as confirmed so the existing list keeps receiving campaigns.

Keep the Resend API key in Supabase secrets. Never add it to the Vite app, a checked-in `.env` file, or Git.

This setting brands newsletter campaigns only. For branded sign-in, confirmation, and password reset emails, configure the Supabase Auth SMTP sender name as `Piece View` in the project Dashboard. See [email branding setup](../EMAIL-BRANDING.md).

## Paystack checkout

Online checkout uses Paystack's hosted checkout. The secret key stays in Supabase Edge Function secrets; the browser receives only Paystack's authorization URL.

Set these secrets in Supabase (Project settings → Edge Functions → Secrets):

- `PAYSTACK_MODE`: `test` or `live`. Defaults to `test` when unset.
- `PAYSTACK_SECRET_KEY`: `sk_test_...` in test mode, `sk_live_...` in live mode. All three functions refuse to run when the key prefix and the mode disagree, so a live key cannot be picked up by a deployment that still believes it is testing.
- `PAYSTACK_WEBHOOK_SECRET`: optional signing secret, only needed for Paystack's timestamped `Paystack-Signature` header. Standard `x-paystack-signature` verification uses `PAYSTACK_SECRET_KEY`.
- `SITE_URL`: the public storefront origin, such as `https://piece-view.vercel.app`. It is also the CORS allow-list and the Paystack callback origin.

Apply `supabase/paystack-payments.sql`, deploy `paystack-initialize`, `paystack-verify` and `paystack-webhook`, then set the Paystack webhook URL to `https://rmgiaeaqcddswjuoqdti.supabase.co/functions/v1/paystack-webhook` with `charge.success` and `charge.failed` enabled. The callback verifies transactions directly with Paystack and the webhook verifies again before touching order payment state or reserved stock; `settle_paystack_order` additionally rejects a currency or amount that does not match the order.

### Going live (account approved)

1. **Paystack → Settings → API Keys & Webhooks** — copy the **live** secret key (`sk_live_...`) from the live, not test, dashboard.
2. **Supabase secrets** — `supabase secrets set PAYSTACK_MODE=live PAYSTACK_SECRET_KEY=sk_live_... SITE_URL=https://piece-view.vercel.app`. Redeploying is not required for a secret change, but redeploy the three functions once if they last shipped before the mode switch existed.
3. **Paystack live webhooks** — set the webhook URL and `charge.success` / `charge.failed` in the *live* dashboard; test and live webhook settings are separate.
4. **Vercel environment variables** — `VITE_PAYSTACK_MODE=live`, keep `VITE_PAYSTACK_ENABLED=true`, then redeploy. Vite inlines these values at build time, so a redeploy is mandatory.
5. **Verify** — checkout should show the green `SECURE` badge instead of `TEST MODE`. Place one low-value live order, confirm the order flips to Paid and reserved stock settles, then refund it from the Paystack dashboard.

For local testing keep `VITE_PAYSTACK_MODE=test` and `VITE_PAYSTACK_ENABLED=true` in `.env.development.local` while the Supabase project is still on `PAYSTACK_MODE=test`. Test checkouts create order records and reserve stock; failed or unavailable initialization releases reserved stock. A successful test payment changes the order's payment state to Paid; fulfilment status remains Pending until an administrator processes the order. Never enter real card details against a test key.

