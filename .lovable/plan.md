
# Phase 2C — Production Hardening Plan

This is ~3–4 weeks of work if shipped in one shot. To keep the preview stable and let you review at safe checkpoints, I'll deliver it in **6 sub-phases**. Approve this plan and I'll start with Sub-phase A immediately. After each sub-phase finishes I'll pause for your go/no-go before moving on.

---

## Sub-phase A — Auth foundation (Google + Email + Magic Link + Password Reset)

- Enable Google OAuth via Lovable Cloud managed broker (`lovable.auth.signInWithOAuth`), call `configure_social_auth` for `google`.
- Rebuild `/login` and `/signup` with: Google button, email/password, magic link tab, "Mot de passe oublié" link.
- Add `/forgot-password` and `/reset-password` routes.
- Add `onAuthStateChange` listener at root → invalidate router + react-query cache.
- Cart persistence across login (already in zustand; verify checkout redirect-back via `?redirect=` search param).
- Profile fields: extend `profiles` table with `avatar_url`, `auth_provider`, `last_login_at`, `phone_verified`.

## Sub-phase B — Phone OTP + Roles expansion

- Enable Supabase phone provider (requires Twilio — I'll request the secrets when we get there).
- Add `/login/phone` flow: international input (Canada default +1), 6-digit OTP with paste + autofocus.
- Extend `app_role` enum: add `vendor_staff`, `super_admin`, `support_agent`. Migrate RLS helpers (`has_role`, `has_any_role`).
- Vendor staff linkage table `bakery_staff (bakery_id, user_id, role)` + RLS.

## Sub-phase C — Checkout, Stripe Elements, Server-side totals

- Recommend & enable **Lovable Payments (Stripe)** — seamless integration, no BYOK.
- Server fn `createCheckoutSession`: re-prices cart from DB, computes tax (GST/QST for QC), delivery fee from Uber quote, service fee, total. Never trusts client totals.
- Stripe Elements (Payment Element) on `/checkout` with Apple Pay / Google Pay enabled via Payment Request Button.
- Idempotency keys on PaymentIntent creation keyed by `cart_hash + user_id`.
- Inventory + delivery-availability validation before PaymentIntent confirm.

## Sub-phase D — Webhooks + Order Engine + Delivery orchestration

- `/api/public/webhooks/stripe` — verify `stripe-signature`, store raw payload in `webhook_events`, idempotent by `event.id`.
- `/api/public/webhooks/uber` — verify `x-uber-signature`, replay protection via event id + timestamp window.
- `src/server/orders/order-engine.ts` — pure state machine: `pending_payment → paid → accepted → preparing → ready_for_pickup → picked_up → in_transit → delivered` (+ `failed`, `refunded`, `cancelled`). Rejects invalid transitions.
- Auto-trigger Uber Direct delivery on `paid → accepted` with fragile-cake instructions: *"Fragile cake delivery. Keep upright at all times. Do not tilt. Handle with extreme care."*
- `deliveries` table: extend with `tracking_url`, `courier_eta`, `picked_up_at`, `delivered_at`, `proof_of_delivery_url`, full state enum.

## Sub-phase E — Admin Operations Dashboard

Routes under `_authenticated/admin/`:
- `/admin/orders` — live order feed (realtime)
- `/admin/payments` — failed payments queue, refund actions
- `/admin/webhooks` — log viewer with filters (provider, status, error)
- `/admin/deliveries` — active deliveries map/list
- `/admin/vendors` — approval queue, suspend
- `/admin/customers` — search, view orders, suspend
- `/admin/security` — auth events, rate-limit hits
- `/admin/system/logs` — structured log search

Vendor dashboard upgrades: hours, delivery radius, prep times, payout info, staff invites.

## Sub-phase F — Hardening, observability, polish, audit

- Structured JSON logger (`src/lib/logger.ts`) → `audit_logs` table for auth/payment/webhook/order/admin events.
- DB hardening migration: add FKs (orders→bakeries, order_items→orders/products, deliveries→orders), indexes (orders.user_id, orders.bakery_id, orders.status+created_at, webhook_events.event_id unique, products.bakery_id+active), soft-delete `deleted_at` on bakeries/products.
- Abuse protection: per-IP/user attempt counters for auth + OTP (DB-backed, since backend rate-limit primitives aren't available — documented as ad-hoc per platform policy).
- SEO: per-route metadata, sitemap.xml route, robots.txt, canonical tags, OG images at leaf routes.
- Mobile polish: skeletons, toasts (sonner already installed), optimistic cart, auto-save checkout draft.
- Final audit: build, type-check, manual test matrix, then the requested 12-point final report.

---

## Technical notes

- **Stack stays:** TanStack Start + Lovable Cloud. Server fns for app logic; server routes only for webhooks under `/api/public/*`.
- **Stripe:** seamless `enable_stripe_payments` (no API keys from you). I will NOT use the BYOK path.
- **Uber Direct:** requires `UBER_DIRECT_CUSTOMER_ID`, `UBER_DIRECT_CLIENT_ID`, `UBER_DIRECT_CLIENT_SECRET`, `UBER_DIRECT_WEBHOOK_SIGNING_KEY` — I'll request these when Sub-phase D starts.
- **Phone OTP:** Supabase Phone provider needs Twilio (or Messagebird) credentials — requested at start of Sub-phase B.
- **Rate limiting:** Lovable backend has no rate-limit primitives; implementation will be ad-hoc DB counters. Per platform policy I'll flag this in the final report.
- **Migrations** are run one sub-phase at a time so the DB stays in a consistent state if you want to pause.

---

## What I need from you now

1. **Approve this plan** (or tell me to merge/skip sub-phases).
2. Confirm I should **enable Lovable Payments (Stripe seamless)** when we reach Sub-phase C — this is a one-time enablement on your account.
3. Confirm phone OTP is wanted now (Sub-phase B) or can wait — it requires Twilio setup on your side.

Once approved I start Sub-phase A immediately.
