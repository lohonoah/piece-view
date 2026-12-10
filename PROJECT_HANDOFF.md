# Piece View Project Handoff

Last updated: 10 December 2026

This file records the recent project decisions and shipped work so the next session can continue without retracing this chat.

## IN PROGRESS — storefront rebuild ("editorial atelier")

The whole customer-facing storefront was rebuilt from scratch behind a new `sf-*` class namespace. Admin and the signed-in dashboard were intentionally left on the legacy markup so they can be migrated safely afterwards.

### Status

- Done and wired: design tokens, store header + drawer, footer + newsletter, landing page, shop grid, product page, cart, wishlist, static pages (support / shipping / returns / privacy), new auth dialog, error boundary.
- Verified: `npm run lint` → 0 warnings / 0 errors · `npm run test` → 15 passed · `npm run build` → clean (`index.css` 158.78 kB, main 397.51 kB).
- Not verified: no browser screenshot pass yet (todo t8). Visual review of hero, marquee, PDP and cart on desktop + mobile is still outstanding.

### New files

| File | Purpose |
| --- | --- |
| `src/styles/theme.css` | Token system (Fraunces + Inter, paper/plum palette, spacing, radii, shadows, `.btn`, `.field`, `.pv-*`). Loaded last so it re-binds `--brand-*` for the legacy CSS. |
| `src/lib/storeConfig.ts` | `SHIPPING_FEE_NGN` (2500), `NGN`, `formatNaira()`, `STORE_CLAIMS`. Single source of truth for the delivery fee. |
| `src/storefront/storefront.css` | Shell, header, hero, marquee, sections, cards, textures, footer, shop toolbar, empty/static states, toast. |
| `src/storefront/storefront-detail.css` | PDP, gallery, option cards, accordion, cart lines/summary, auth dialog. |
| `src/storefront/routing.ts` | `navigate()`, `scrollToSection()`, `isLandingRoute()`. |
| `src/storefront/StoreHeader.tsx` | Announcement bar, 3-zone header (nav / centred wordmark / actions), drawer rendered as a sibling so `backdrop-filter` cannot trap `position: fixed`. |
| `src/storefront/SiteFooter.tsx` | Brand column, shop/help links, newsletter RPC, socials, legal row. |
| `src/storefront/ProductCard.tsx` | 4:5 media card, hover CTA, wishlist toggle, stock state. |
| `src/storefront/LandingPage.tsx` | Hero (dynamic first product), marquee, `#collection` grid, `#story` plum section, hair guide, styling CTA. Content only — the shell lives in `StoreRoutes`. |
| `src/storefront/HairGuideSection.tsx` | Four textures + five care essentials (`#hair-guide`, `#care-essentials`). |
| `src/storefront/ProductPage.tsx` | Gallery, cap/density/lace option cards, qty, add-to-bag, wishlist, WhatsApp deep link, assurance list, 3-item accordion, related grid. |
| `src/storefront/ShopPage.tsx` | Shop head, category chips, search, sort, count, empty/error states. |
| `src/storefront/CartPage.tsx` | Cart lines with variant keys, qty sync against stock, stock warning, sticky summary. |
| `src/storefront/WishlistPage.tsx` | Saved pieces grid + empty state. |
| `src/storefront/StaticPage.tsx` | Support / shipping / returns / privacy copy, using `SHIPPING_FEE_NGN` and the WhatsApp number. |
| `src/storefront/AuthDialog.tsx` | Login / signup / forgot / reset dialog on `.sf-auth*`. |
| `src/storefront/cartActions.ts` | `PURCHASE_LIMIT`, `addToCart()`, `toggleWishlistItem()` — one implementation instead of three. |
| `src/storefront/StoreRoutes.tsx` | Store shell + route switch; also renders `.sf-toast` with a 4.2 s auto-dismiss. |
| `src/ErrorBoundary.tsx` | Render-crash guard mounted in `main.tsx`. |

### `src/AppNew.tsx` after the rewrite (431 lines, was 1020)

Deleted: `Landing`, `LandingFooter`, `CustomerCartRoute`, `ProductDetail`, `CustomerPage`, `CustomerStoreHeader`, `navigateToAbout`, `navigateToHairGuide`, `CatalogRetryNotice`, the `publicCustomerRoute` early return and `COPYRIGHT_YEAR`.

Kept: all state, effects, auth submit logic, admin page, dashboard routes, `WishlistDashboard`, `AddressPage`, `AccountPage`, `PolicyPage`, `VerificationStatus`.

Routing is now: `passwordResetRoute` → `AuthDialog` · `/admin` → admin gate · `#/dashboard/*` → dashboard shell · everything else → `<StoreRoutes>`.

### Deliberate removals

- All fabricated social proof: the 4.9/5 rating, the "42 verified reviews", the invented testimonials and the fake countdown were removed from the landing page and PDP. The PDP accordion now says reviews publish only after a verified, delivered order.
- `galleryImages = [product.image]` fake multi-angle gallery (superseded by the single honest studio photo + a note offering extra daylight photos).
- Dead `#/cart` block inside the old `CustomerPage`, unused `saveStoreSettings`/`promoCodes` usage, `CustomerStoreHeader.css` and `AuthCardBackground.css` imports.

### Design polish pass (9 December 2026)

- Added a masthead line to the hero (`No. 01 / The atelier edit` · `Lagos studio · Human hair, verified`) plus a rotated edge caption and an offset hairline arch echoing the photo frame.
- Introduced `.sf-kicker` — a serif section numeral, tracked sans label and a hairline rule — used by every section and page header (01 shop the edit, 02 our promise, 03 find your finish, 04 the care edit, 05 personal styling).
- Rebuilt the shop masthead as a two-column editorial header: oversized `Premium wigs *&* extensions` with an italic ampersand, lede set to the right.
- Footer gained a colophon band — italic tagline over an oversized ghosted `Piece View` wordmark.
- Header: navigation trimmed to five distinct items, active route state (`is-active` + `aria-current`) driven by the new `hash` prop, and a scroll-driven shadow via `animation-timeline` inside `@supports`.
- Typography: `text-wrap: balance` on headings, `pretty` on paragraphs, tabular figures on prices, thin themed scrollbars.
- Texture: 3% SVG grain overlay on `.sf-store` only, marquee separators became mauve diamonds, quote block got a hairline gutter rule.
- Product cards and the PDP gallery gained an inset mat hairline; wishlist buttons stay visible on touch devices (`@media (hover: none)`).
- Replaced the plain "Loading the collection…" text with shimmering skeleton cards (`ProductSkeletons`), keeping an `sr-only` live status.
- Anchor targets now use `scroll-margin-top: 112px` so `scrollToSection` clears the sticky header.

### Console pass — dashboard, admin and checkout (9 December 2026)

- New `src/styles/console.css`, imported **last** in `AppNew.tsx`. It re-skins the legacy minified screens without editing them, using three scopes: `.cx-shell` (customer dashboard), `.cx-admin` (administrator) and `.cx-checkout` (checkout + payment return). Two-class descendant selectors give it the specificity to beat the old single-class rules.
- Customer dashboard: plum rail with hairline nav groups, blush active marker and a profile block; sticky blurred topbar with pill search; Fraunces page titles followed by a hairline rule; stat cards where the first card is a plum panel; restyled order table, wishlist grid, address/account forms, empty states, help grid, policy pages, account search and toast.
- Admin: re-bound the legacy `--admin-*` variables to the Piece View tokens on `.cx-admin`, which re-themes every existing admin rule at once; then the plum rail with icons on all ten tabs, header with serif title, stat cards, panels, tables, customer master/detail, private notes, settings, orders workspace, product catalog, marketing, analytics and tracking.
- Checkout: paper surfaces, Fraunces headings, numbered progress rail, payment-option cards with a selected glow, sticky summary with a blush radiance, sign-in gate and payment-return sheet.
- Icons added to the admin tab definitions (now `Array<[string, string, typeof LayoutDashboard]>`) and to the sidebar `Preferences` / `Admin panel` entries.
- The customer overview is no longer four counters: it now carries a **Recent orders** panel (order id, piece count, payment method, total, colour-coded status pill, all linking through to My orders) and a **Keep going** shortcuts panel (track an order, manage addresses, continue shopping).
- Production build clean: CSS 219.60 kB (gzip 38.01 kB), main 401.94 kB. Package renamed `new-folder` → `piece-view` in `package.json` and `package-lock.json`.

### Category icons, richer account overview, password reveal fix (9 December 2026)

- New `src/storefront/categoryIcons.tsx`: a keyword-mapped `CategoryIcon` (`bundle`, `wig`, `closure`, `frontal`, `extension`, `synthetic`, `care`, `texture`, `accessor`, `instal`) built with `createElement` so the lucide component keeps a stable identity. Categories an admin invents later still resolve, falling back to `Sparkles`.
- Shop filter chips now carry an icon on every pill (muted mauve, switching to blush when active); the product breadcrumb and the "Collection" row in the details accordion show the same mark.
- Footer Shop column gained icons, and its links now deep-link the filter: `#/shop?c=<category>`. `StoreRoutes` reads that with a module-level `categoryFromHash()` and a `hashchange` listener (no setState-in-effect), and `ShopPage` has a category-aware empty state.
- Account overview: each summary card has a leading icon, `Keep going` rows now have leading icons plus a quieter trailing chevron, and a full-width **Shop by category** panel (`.cx-cats`) lists every live catalogue category with its icon, linking straight into the filtered shop.
- Password reveal: the reset/new-password fields were still text `Hide`/`Show` inside a 34px circle, which is what overflowed the input. All four fields now use `Eye`/`EyeOff` with `aria-label`/`title`; `.sf-auth__eye` is a fixed 34px circle with `z-index: 2`, the input reserves 52px of right padding, and Edge/WebKit's native reveal control (`::-ms-reveal`, `::-webkit-credentials-auto-fill-button`) is hidden so only one eye ever shows.
- Verified: `tsc -b` exit 0, oxlint 0 warnings / 0 errors, vitest 15/15, production build clean (CSS 225.31 kB / 38.74 kB gzip).

### Paystack live-mode switch (9 December 2026)

- The integration is no longer test-only. The Edge Functions now resolve a mode: `PAYSTACK_MODE` (`test` by default) must agree with the secret key prefix — `sk_test_` for test, `sk_live_` for live — and every function refuses to run on a mismatch. `_shared/paystack.ts` exposes `getPaystackMode()` and `getPaystackSecretKey()`; `getPaystackTestSecretKey()` is gone.
- `paystack-initialize` catches the key error after claiming the reference, releases the reserved stock through `settle_paystack_order` and returns 503 with a retryable flag, so a misconfigured mode cannot strand inventory.
- `isValidWebhookSignature` accepts the legacy `x-paystack-signature` header for both modes (it was hard-coded to `sk_test_`), still preferring the timestamped `Paystack-Signature` when `PAYSTACK_WEBHOOK_SECRET` is set.
- Frontend: `isPaystackTestModeEnabled` became `isPaystackCheckoutEnabled` (enabled flag + a recognised `test`/`live` mode, anything else stays off) plus `paystackMode()` for labelling. Checkout shows `TEST MODE` only in test; live shows a green `SECURE` badge and a live-appropriate hint, and the submit button reads “Continue to secure payment”.
- Docs updated: `supabase/functions/README.md` now carries the five-step go-live checklist, `README.md` describes the two-sided gating, `.env.example` notes that `VITE_PAYSTACK_MODE` must match the Supabase secret.
- Not done from here: the live secret, the live webhook URL and the Vercel env change all require your accounts. `supabase db push` for `20261202120000_wig_customization_checkout.sql` is still outstanding.

### Next steps (resume here)

1. **Visual pass** — open `npm run dev` and check landing, shop, PDP, cart, auth dialog (all three modes, both password fields), checkout, then `#/dashboard/*` and `/admin` at phone, tablet and desktop widths.
2. Confirm the new console rules did not leave stale styling on any legacy screen: `AdminOrders`, `AdminCatalog`, `MarketingAdmin`, `Analytics`, `TrackingPage` were restyled by selector only, never by markup, so they are the most likely place for a spacing regression.
3. The duplicate `supabase/paystack-payments.sql` is byte-identical to `supabase/migrations/20261120120000_paystack_payments.sql`, but `README.md` names the root script in its documented install order — so it is deliberately kept. Deleting it means editing those README instructions in the same commit.
4. The wig-customization migration (`20261202120000_wig_customization_checkout.sql`) still has to be applied to the linked Supabase project with `supabase db push`.

### Notes for the next session

- Storefront CSS must stay after `BrandPalette.css` in the import order inside `AppNew.tsx`, otherwise the legacy tokens win. `console.css` sits after both storefront sheets, which is what lets `cx-*` override `AdminDesign.css` / `CustomerDesign.css` / `AppNew.css`.
- `sf-*` is a fresh namespace; never reuse old class names (`landing`, `hero`, `customer-*`) in the new components or the minified legacy rules will fight them.
- The legacy admin palette lives in `--admin-*` custom properties on `.admin-page`; console.css re-declares them on `.cx-admin` so old admin rules inherit brand colours. Keep that block when editing.
- `SHIPPING_FEE_NGN` is now read by `CartPage`, `StaticPage`, `ProductPage` and `CheckoutPage`. Change the constant, not the copy.
- Category icons live in one place (`storefront/categoryIcons.tsx`). Add a keyword rule there instead of importing a lucide icon at each call site; the rule list is ordered, so put narrow patterns above broad ones (`instal` before `wig`).
- Shop category deep links are `#/shop?c=<url-encoded category>`; any new surface should use that shape so `StoreRoutes` picks it up through `hashchange`.

## Product direction

- Polish the Piece View web app, starting with the admin experience and then improving the customer storefront.
- Use the supplied Piece View logo and matching brand colors; provide a favicon that fits the identity.
- Continue Paystack setup locally while Paystack account verification is pending; do not enable live payment keys until the account is approved.

## Work completed

- Fixed the Vite production chunk warning by lazy-loading admin analytics and splitting Supabase into its own chunk.
- Fixed the admin mobile navigation stacking issue so the open drawer sits above its backdrop and menu items can receive taps.
- Added the missing `admin_update_customer_order_status_with_note(text,text,text)` database function. It is tracked in `supabase/migrations/20261120130000_admin_order_status_tracking_notes.sql` and was applied to the production Supabase project.
- Added restored-session loading and visible signed-in account status on the storefront, including Shop and related store routes.
- Made the sign-up dialog fit mobile screens: it can scroll within the viewport, including short screens and the on-screen keyboard. Desktop keeps a centered dialog capped at 430 px wide.
- Added product duplication and permanent deletion features in Admin Catalog, along with out-of-stock badge indicators.
- Added same-status customer tracking note updates (`20261120140000_allow_same_status_tracking_updates.sql`).
- Added support for guest order tracking in `TrackingPage` without requiring a pre-existing local session record.
- Fixed React effect lint warnings in `TrackingPage` and `CheckoutPage` flagged by Oxlint, achieving 0 warnings and 0 errors across 18 files.
- Optimized customer cart and wishlist database sync in `AppNew.tsx` with a 400ms debounce to prevent database write storms on rapid quantity clicks.
- Fixed mobile header overlapping issue: eliminated conflicting multi-line flex wrapping and height overflow rules across `AppNew.css`, `CustomerDesign.css`, and `CustomerStoreHeader.css`.
- Ensured all header items (Brand, Account, Wishlist, Cart bag, and Navigation) fit cleanly on mobile with a sticky top bar, a swipeable horizontal sub-nav strip, and an expandable dropdown drawer.
- Implemented a movable, draggable floating cart bag widget (`MovableCartBag`) with touch/drag support that saves its position in `localStorage` and navigates to `#/cart`.
- Built Direct Bank Transfer checkout interface with copyable account details, automatic narration reference, sender verification inputs, and smooth fallback.
- Added 1-click Admin Bank Transfer confirmation workflow in `AdminOrders.tsx` with instant tracking note generation.
- Added multi-angle product gallery with interactive thumbnails in `ProductDetail`. _(superseded: that gallery only repeated one image — removed in the December storefront rebuild.)_
- Added verified customer reviews and 4.9-star rating social proof section with verified buyer badges. _(superseded: the rating and review counts were fabricated and have been removed.)_
- Added 1-click WhatsApp VIP concierge order & consultation button on product pages with pre-filled product details.
- Added database migration `supabase/migrations/20261123100000_bank_transfer_payment_support.sql` for Bank Transfer order processing and admin verification.
- Ignored CLI cache directory `supabase/.temp/` in `.gitignore`.
- Production build completed cleanly with `tsc -b && vite build`.

## Latest publish

- Git branch: `master`
- Latest commit: `c8c77de` (`Fix mobile header overlapping and add movable shopping bag icon`)
- GitHub branch was pushed and confirmed clean after push.
- Vercel production deployment is Ready at <https://piece-view.vercel.app>.
- Deployment inspection URL: <https://vercel.com/lohonoahs-projects/piece-view/3G3CugLxi5XvqBwoFEgty9HuiVTE>

## Security hardening (9 December 2026)

Audit of the live deployment, then four changes:

- **Response headers** in `vercel.json`: HSTS, `nosniff`, `X-Frame-Options: DENY`, `Permissions-Policy`, a strict CSP, and immutable caching for `/assets/*`. The CSP pins the inline JSON-LD block by SHA-256, so editing that block in `index.html` also means updating the hash in `vercel.json`.
- **Checkout redirect pinning**: `isPaystackCheckoutUrl()` in `CheckoutPage.tsx` refuses anything that is not an `https` `paystack.com` host before navigating.
- **Newsletter consent**: `20261209150000_harden_newsletter_resubscribe.sql` stops an anonymous subscribe call from clearing `unsubscribed_at`, so a stranger cannot re-opt-in an address that opted out.
- Verified clean: `npm audit` 0 vulnerabilities, no tracked secrets or `.env` files, every table has RLS, every `security definer` function pins `search_path`, tracking and receipts are scoped to `auth.uid()`, role changes are trigger-guarded, and the admin role is re-checked server-side in the Edge Functions.

Remaining, backend-side only: Supabase email-confirmation and rate-limit settings live in the dashboard, and the newsletter flow has no double opt-in yet.

## Production readiness pass (9 December 2026)

Release-candidate audit across performance, SEO, resilience, accessibility and configuration.

- **Image payload**: the eleven catalog JPEGs were 3456×4838 originals totalling **20.0 MB**. They are now sized for a 1600px card with quality 82 — **2.49 MB total, largest file 518 KB** (an 88% reduction). Every grid keeps its `aspect-ratio`, so the smaller files did not introduce layout shift.
- **Second-pass loading**: `loading="lazy" decoding="async"` on cart, bag and checkout thumbnails; the hero and product gallery keep `fetchPriority="high"` with `decoding="async"`.
- **Per-route metadata** (`src/storefront/pageMeta.ts`): the document shell is shared by every hash route, so the file owns a route table plus a product resolver and writes `title`, `description`, `og:*`, `twitter:*` and an absolute `og:image`. Unknown routes report *Page not found*, and the router now renders a real 404 screen instead of the landing page. Covered by `pageMeta.test.ts` (7 cases).
- **Accessibility**: a *Skip to content* control in front of the header. It is a button rather than an anchor because a `#anchor` link would be swallowed by the hash router; it moves focus to `<main id="store-main" tabIndex={-1}>`.
- **No-JavaScript fallback**: `index.html` carries a `<noscript>` panel with the concierge address, so a blocked script does not leave a blank page.
- **Dead weight removed**: `src/index.css` was the untouched Vite template (a `#root` fixed at 1126px, a purple accent, global `h1`/`h2` sizes) that only survived because later sheets overrode it. Its remaining job — the 18px type base every `rem` token depends on — is now an explicit `html { font-size: 112.5% }` in `theme.css`, which preserves the current rendering exactly. `public/icons.svg` and a stray optimisation script were deleted.
- **Caching**: `/hair/*` now sends `public, max-age=3600, stale-while-revalidate=604800`.

Gates on the current tree: `tsc -b` clean, oxlint 0 warnings / 0 errors, **23/23 tests**, production build clean (CSS 224.3 kB / 38.3 kB gzip, main JS 415.0 kB / 120.4 kB gzip, Supabase 216.0 kB, lazy Analytics 446.6 kB).

### First-paint and first-load pass (10 December 2026)

The storefront is a hash-routed SPA, so a cold visit used to paint a white window until the bundle parsed and then skeletons until Supabase answered.

- **Boot panel** (`index.html`): an inline `<style>` block plus a `#pv-boot` wordmark panel inside `#root`, so the first paint is the paper-coloured atelier mark with a sweeping hairline instead of white. It is removed in `main.tsx` immediately before `createRoot`, which is after the whole module graph has parsed. Inline styles are allowed by the CSP (`style-src 'unsafe-inline'`) but inline scripts are not, so the panel is pure HTML/CSS; the JSON-LD hash is untouched.
- **Catalogue cache** (`src/storefront/catalogCache.ts`): the last successful catalogue is stored under `pieceview_catalog_cache_v1` with a 7-day TTL and light shape validation. `AppNew` hydrates `catalogProducts` from it, starts with `catalogLoading` already false, and refreshes with `loadCatalog({silent:true})` — skeletons only appear on a genuinely cold cache. Realtime catalogue pushes are silent too, so an admin edit no longer flashes the grid. A failed refresh keeps the cached grid and only surfaces the error panel when nothing has ever been shown (`catalogReadyRef`). Stale stock numbers are safe: `place_order` re-reads `stock_quantity` and rejects an oversold line.
- **Routes are split**: `AdminCatalog`, `AdminOrders`, `MarketingAdmin`, `TrackingPage` and `CheckoutPage`/`PaymentReturnPage` are now `lazy()` behind `Suspense` with in-context fallbacks. Analytics was already lazy.
- Result: main JS **414.95 kB → 359.98 kB** (120.40 → 107.00 kB gzip), CSS **224.32 kB → 202.41 kB** (38.26 → 34.51 kB gzip), with new on-demand chunks `CheckoutPage` 16.6 kB, `AdminCatalog` 26.8 kB, `AdminOrders` 8.6 kB, `MarketingAdmin` 3.3 kB, `TrackingPage` 2.9 kB.
- Gates after the change: `tsc -b` exit 0, oxlint 0 warnings / 0 errors (48 files), vitest 23/23, production build clean.

### Checkout bank-transfer panel on mobile (10 December 2026)

Choosing *Direct Bank Transfer* used to shove the checkout around on a phone. Four separate causes, all fixed:

- **Panel inside the fieldset.** The transfer panel rendered between the three radio options, so opening it split "Direct Bank Transfer / Pay on delivery / Paystack" apart. It now renders as its own `<section class="bank-transfer-box">` after the `</fieldset>`, before the submit button, with a real `<h2>` heading.
- **`<fieldset>` min-inline-size.** A fieldset defaults to `min-inline-size: min-content`, so the wide children the panel added widened the column instead of wrapping — the page scrolled sideways. `.cx-checkout .checkout-payment-methods` now pins `min-inline-size: 0`, and the form, section, account card and option copy all carry `min-width: 0`.
- **Native file input.** `.checkout-form input:not([type=radio]):not([type=file])` deliberately excludes file inputs, so the receipt control kept its intrinsic width (wider than a 360px phone) and overflowed. It is now `display: block; width: 100%; height: auto; min-height: 44px` with a themed `::file-selector-button`.
- **`acct-number-copy` styled as a button.** The console skin applied `height: 34px; padding: 0 12px; border` to the *wrapper* as well as the copy button, clipping the number chip and button inside it. The wrapper is now a wrapping flex row with no chrome; only `.copy-acct-btn` keeps the pill.

Also themed: the panel was still on the old beige palette (`#fbfbf9` / `#e7e5de`) with a stray `margin-left: 25px`; it now uses `--paper-2`, `--line`, `--r-3`, a display-font heading, tabular account figures and a stacked layout under 900px with a 40px tap target on the copy button.

Gates: `tsc -b` exit 0, oxlint 0 warnings / 0 errors, vitest 23/23, build clean (`CheckoutPage` chunk 16.77 kB, main 359.98 kB).

Live-payment check after deploy: `PAYSTACK_MODE` in Supabase matches `sha256("live")`, `VITE_PAYSTACK_MODE="live"` and `VITE_PAYSTACK_ENABLED="true"` in Vercel (no BOM), functions `paystack-initialize/verify/webhook` deployed 9 Dec 13:54 UTC at v9/8/8.

### Newsletter double opt-in (10 December 2026)

The landing-page form confirmed the subscriber but never sent a single email: `SiteFooter` called the `subscribe_to_newsletter` RPC, which only wrote a row. Campaign sending was separately dead because the project has no `RESEND_API_KEY` / `NEWSLETTER_FROM`, so `send-newsletter` answers `503 Newsletter sending is not configured yet.` Neither was a code defect — the mail provider was never connected.

- **`newsletter-subscribe`** (new, `verify_jwt = false`): validates the address, writes the row as *pending* with a fresh `confirm_token`, and posts a confirmation email through Resend. It answers `503` when the provider secrets are missing, so the footer says signup is unavailable instead of promising mail that cannot be sent. Repeats within ten minutes reuse the same answer without resending, an already-confirmed address gets the same generic reply, and a hashed `x-forwarded-for` is capped at five signups per hour through `newsletter_signup_requests`.
- **`newsletter-confirm`** (new, `verify_jwt = false`): the link opens a small branded HTML page and stamps `confirmed_at`, clears `unsubscribed_at` and rotates nothing else. Only a *pending* row can be confirmed, so a replayed or forwarded link cannot resubscribe somebody a second time. This is what finally makes re-subscribing after an unsubscribe safe, replacing the old no-op rule from `20261209150000_harden_newsletter_resubscribe.sql`.
- **Migration `20261210120000_newsletter_double_opt_in.sql`**: adds `confirmed_at`, `confirm_token`, `confirmation_sent_at` and the signup-rate table; backfills existing rows as confirmed so the current list stays mailable; revokes the public `subscribe_to_newsletter` RPC (now `401` for anon); narrows `admin_list_newsletter_subscribers()` to confirmed-and-subscribed only.
- **`send-newsletter`** now filters `.not('confirmed_at', 'is', null)`, so pending addresses never receive a campaign.
- **Footer copy** changed from "You are on the list." to "Check your inbox to confirm.", and the form surfaces the function's own error text (provider unavailable, too many attempts) instead of a raw PostgREST message.

Verified after deploy: `newsletter-subscribe` → `503` (provider secrets absent, as expected), old RPC → `401`, `newsletter-confirm?token=<unknown>` → `200` with the "Link already used" page. Gates: `tsc -b` exit 0, oxlint 0/0 on 50 files, vitest 23/23, build clean (main 360.16 kB).

Still required from the operator: a Resend account with a verified sending domain, then `supabase secrets set RESEND_API_KEY=re_... NEWSLETTER_FROM="Piece View <updates@yourdomain>"`. No redeploy is needed for secrets; signup starts working on the next request.

## Pending / next checks

- Newsletter mail is wired end to end but inert until `RESEND_API_KEY` and `NEWSLETTER_FROM` are set in Supabase secrets (verified sending domain first).
- Register the Paystack **live** webhook (`charge.success`, `charge.failed`) and place one low-value live order, then refund it.
- Re-enable L3 in Qoder Security settings if the scanner should run on future pushes.
- On a phone, refresh the production app and confirm the sign-up dialog scrolls with the keyboard open, the customer header shows the signed-in state, and the admin drawer navigation accepts taps.
