# Same-Day Cake Delivery Marketplace — Build Plan

This is a large, multi-week scope. I'll build it in clearly scoped phases so each one is shippable and testable. Trying to ship everything in one pass would produce broken, untestable code.

## Important upfront notes

- **Stack reality**: This Lovable project runs on **TanStack Start (React 19 + Vite)** deployed to Cloudflare Workers, with **Lovable Cloud** (managed Supabase) as the backend. It is *not* Next.js + a self-hosted Node server. I'll build on the supported stack rather than fight it. Lovable Cloud gives you Postgres, auth, storage, and server functions out of the box — no MochaHost needed.
- **MochaHost / Node-only hosting**: Not compatible with this template. If you specifically need MochaHost, we'd need a different project (custom Node/Next.js export). Recommend publishing on Lovable instead — same-day deploys, custom domains, scales fine for a marketplace.
- **Uber Direct**: Correct — Uber Direct is the right product. Credentials live as backend secrets; all Uber calls happen in server functions. We'll add `UBER_CLIENT_ID`, `UBER_CLIENT_SECRET`, `UBER_CUSTOMER_ID`, `UBER_WEBHOOK_SIGNING_KEY` via the secrets tool when we reach that phase.
- **Stripe**: I'll use Lovable's built-in Stripe payments (no BYOK account setup needed) when we reach checkout.

## Phase 1 — Foundation & customer-facing site (this PR)

Goal: a beautiful, real homepage + browsing experience with seeded mock data, so you can see and feel the product immediately.

1. Design system: warm, premium, food-focused palette (soft cream, deep berry accent, chocolate neutral), display font + clean body font, rounded cards, generous spacing. Tokens in `src/styles.css`.
2. Routes:
   - `/` Homepage (hero w/ address search, featured categories, popular cakes, featured bakeries, "How it works" w/ Uber Direct step, reviews, vendor CTA, footer)
   - `/cakes` Browse + filter by category
   - `/cakes/$slug` Product detail (sizes, flavours, fillings, message, candles, allergy notice, prep time, same-day badge)
   - `/bakeries` and `/bakeries/$slug`
   - `/how-it-works`, `/for-bakeries`, `/about`, `/contact`
3. Cart (client state via Zustand), cart drawer + `/cart` page.
4. Mock data layer (typed) for cakes/bakeries/categories so the UI is fully populated. Real DB comes in Phase 2.
5. SEO: per-route titles, meta descriptions, og tags, hero images as og:image on product pages.
6. Hero + category imagery generated.

## Phase 2 — Cloud, auth, real data, customer accounts

1. Enable Lovable Cloud.
2. Schema (migrations): `profiles`, `user_roles` (enum: customer/vendor/admin), `vendors`, `vendor_locations`, `categories`, `products`, `product_images`, `product_options`, `product_addons`, `reviews`. RLS on every table. `has_role()` security-definer fn for admin/vendor checks.
3. Auth (email/password + optional Google), `/login`, `/signup`, `/account` (orders, addresses, reviews).
4. Replace mock data with real queries via `createServerFn`.
5. Storage bucket for cake images.

## Phase 3 — Vendor dashboard

1. `_authenticated/vendor/*` routes guarded by `has_role('vendor')`.
2. Onboarding (store profile, pickup address, business hours, same-day cutoff, delivery radius).
3. Product CRUD with options/addons + image upload.
4. Order inbox with status transitions: new → accepted → preparing → ready_for_pickup → picked_up → delivered.
5. Pause same-day toggle, sales summary, payout summary.

## Phase 4 — Checkout, Stripe, orders

1. `orders`, `order_items`, `payments`, `carts` tables with strict RLS.
2. Lovable built-in Stripe payments enabled; products synced.
3. Address validation + delivery date/time picker; bakery-side feasibility check (open? prep time fits? in-zone?).
4. Server-side total recomputation before payment intent.
5. Order confirmation, status page, customer order history, email receipts.

## Phase 5 — Uber Direct integration

1. Server-only client module (`src/lib/uber.server.ts`) handling OAuth token caching (`eats.deliveries` scope) — token cached in memory + DB row to survive restarts.
2. `delivery_quotes`, `deliveries`, `delivery_events` tables.
3. Server function `getDeliveryQuote({ pickup, dropoff, pickup_ready_dt })` called at checkout *before* payment. Quote ID + fee + ETA stored, fee shown to customer. Admin setting controls passthrough/markup/free-over-X/flat.
4. On vendor "ready_for_pickup", server function creates the delivery using stored quote, with fragile/keep-upright instructions and contact info.
5. Tracking URL surfaced to customer + vendor + admin.
6. Public webhook route `src/routes/api/public/uber-webhook.ts`:
   - Verifies `x-uber-signature` HMAC-SHA256 against `UBER_WEBHOOK_SIGNING_KEY` using `timingSafeEqual`.
   - Updates order/delivery status, appends `delivery_events`.
7. Status mapping to the order statuses you listed.

## Phase 6 — Admin dashboard

1. `_authenticated/admin/*` guarded by `has_role('admin')`.
2. Vendor approval queue, customer & vendor management, category management, all-orders view with delivery + Uber logs, refund/dispute tools, commission %, delivery-fee policy, featured bakery + homepage banner controls, city/zone controls, analytics.

## Phase 7 — Polish

Reviews UI, transactional emails (Resend connector), SMS (Twilio connector) for status updates, scheduled-order support, allergy disclaimer wiring everywhere, accessibility & performance pass, Lighthouse SEO pass.

## What I'll do *now* if you approve

Just **Phase 1**. You'll have a real, beautiful site to click through within one turn. Then I'll wait for your go-ahead before each subsequent phase so you can review, give feedback, and we don't burn credits on direction you'd want changed.

## Decisions I need from you before Phase 2+

1. **Hosting**: OK to publish on Lovable (recommended), or do you really need MochaHost? If MochaHost is required, this project template won't fit and we'd need to start a different kind of project.
2. **Auth providers**: Email/password only, or also Google sign-in?
3. **Currency & primary market** (for Stripe + Uber Direct city availability).
4. **Delivery-fee default policy**: passthrough, markup %, free over $X, or flat?

You can answer those after seeing Phase 1 — they're not blockers for the homepage build.
