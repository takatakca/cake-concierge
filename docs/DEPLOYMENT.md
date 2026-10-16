# INNTIME.CA — Deployment runbook

## Current evidence

GitHub repo: https://github.com/takatakca/cake-concierge, branch `main`.
Build pipeline: `.github/workflows/inntime.yml` (Bun install, security regression tests, Vite build, artifacts).
Existing live public domain: https://inntime.ca/ — different storefront; its deployment association with this repository has **not** been established.

## Environments / strategy

The app currently provides `wrangler.jsonc` and a Cloudflare Workers SSR server entry. This does not prove the production DNS or hosting is Cloudflare. Do not deploy these Worker assets to MochaHost cPanel as if they were a static PHP site. MochaHost Node deployment would need a compatible Node runtime/adapter, appropriate health endpoint, immutable artifact transfer and application restart.

The GitHub deploy job stays disabled unless repository variable `INNTIME_DEPLOY_TARGET=cloudflare` is set. For that target, configure secrets `INNTIME_CLOUDFLARE_API_TOKEN` and `INNTIME_CLOUDFLARE_ACCOUNT_ID` scoped to production, plus variable **`INNTIME_DEPLOY_HEALTH_URL`** with the approved HTTPS URL ending `/api/public/health`. The job refuses to deploy without this URL and fails unless the deployed service responds with the **exact GitHub commit SHA**. A successful Worker deployment alone does NOT redirect the public domain.

## Build procedure

1. Node.js 22 / Bun, checkout `main`.
2. `bun install --frozen-lockfile`.
3. `bun test tests/` (Stripe signature/payment ownership and live-payment release gates).
4. `bun run build` (generates the TanStack Router route tree).
5. `bunx tsc --noEmit` (strict TypeScript verification must follow route generation).
6. Check GitHub Actions run conclusion, test logs and artifacts.
7. On a deployed target, request `GET /api/public/health` and verify the `service=inntime`, `status=ok`, `check=liveness` and `version` fields; compare `version` with the expected GitHub SHA. This only tests HTTP liveness, not DB/payment readiness.

## Configuration and secrets

**Build variables (publishable only):** `INNTIME_SUPABASE_URL`, `INNTIME_SUPABASE_PUBLISHABLE_KEY`, `INNTIME_STRIPE_PUBLISHABLE_KEY`.

**Server-only secrets:** `SUPABASE_SERVICE_ROLE_KEY`, `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`, optional Uber Direct credentials (`UBER_DIRECT_CUSTOMER_ID`, `UBER_DIRECT_CLIENT_ID`, `UBER_DIRECT_CLIENT_SECRET`). Inject through deployment platform, not repository files or build logs.

**Live-payment release gate:** `INNTIME_ENABLE_LIVE_PAYMENTS=false` by default. A `sk_live_` or `rk_live_` Stripe secret cannot create/reopen a PaymentIntent until the hosting environment explicitly supplies `INNTIME_ENABLE_LIVE_PAYMENTS=true`. Even then, the server rejects unquoted deliveries, test Uber quotes and (for retries) quotes not bound to the current order. Do not toggle this flag until the real delivery operation, payments, refunds, signed webhooks and rollback are verified. `pk_test_` and `sk_test_` can be used for isolated test flows without this live-release flag.

For Google sign-in, enable the **Google OAuth provider** on the intended Supabase Auth project, register Google's authorized callback for the Supabase Auth endpoint, and allow the current production and staging application origins/return URLs in Supabase Auth Redirect URLs. Sign-in starts via `supabase.auth.signInWithOAuth({ provider: "google" })`, not the old Lovable OAuth broker. Verify a complete browser sign-in callback; source build alone does not prove the provider is configured.

On the final server, verify Supabase Auth site/callback origins, webhook endpoints and RLS/migrations. Rotate any credential previously committed into `.env` history.

## Merchant and delivery acceptance requirements

- Test with three distinct authenticated INNTIME identities: unrelated customer, bakery owner and assigned `bakery_staff`. Validate that only merchant owner/verified staff/admin can list and mutate bakery orders or dispatch couriers, and customers of other tenants cannot read these records through RLS.
- Check `tests/vendor-delivery-policy.test.ts` and the extended `tests/vendor-authorization.test.ts`. A real Uber Direct delivery must **not** expose or accept manual vendor status controls. Manually simulated deliveries must be clearly test-only.
- Paid vendor orders cannot currently be rejected; an authorized refund flow has not been verified. Merchant fulfillment is also blocked until `paid_at` is persisted by the signed Stripe webhook. Implement and test Stripe refund idempotency, partial/full refund handling and correct order-state transitions before enabling paid-order cancellation or live commerce launch.
- All updates from October 16 are **pushed only**, not CI-verified. Latest run `38852951996` failed before job setup (`runner_id=0`, no steps). Production release is still blocked.

## Checkout persistence and Stripe E2E verification

- The October 15 checkout update uses the Supabase service-role client to associate the verified Stripe intent with the authenticated customer's exact pending order. Provide `SUPABASE_SERVICE_ROLE_KEY` only to a protected server-side runtime; never inject it into client build variables.
- Validate new orders in Stripe test mode: one pending order, one PaymentIntent under repeated submissions, order row/amount/currency agreement, no downgrade on older failed events, and a recoverable pending order if a write is interrupted.
- New unit tests at `tests/payment-record-integrity.test.ts` must pass together with the existing tests. **Not yet run on GitHub**, because no hosted runner was assigned to the recent jobs.

## Database migration required before deploying new webhook code

- Apply `supabase/migrations/20261015122100_stripe_webhook_atomic_claim.sql` **to the intended INNTIME Supabase project only**, after verifying backup and earlier migrations. It creates a server-only `claim_stripe_webhook_event` RPC and processing token columns. Without it, the updated Stripe endpoint returns 503 and **cannot accept payments reliably**.
- On an isolated test DB with all migrations applied, run `psql -v ON_ERROR_STOP=1 -f supabase/tests/stripe_webhook_claim.sql`. The SQL script rolls back all test records; this exercise has **not yet been run** in a project environment. Confirm `anon` and `authenticated` cannot execute the function, and that the service role can.
- Do not enable live Stripe keys until a signed `payment_intent.succeeded` request advances the correct order, duplicate/stale requests do not double-process, and out-of-order failures cannot downgrade it.
- GitHub Actions currently returns failures with no job steps or assigned runner (October 15, 2026). This can indicate GitHub account/runner billing or runner provisioning problems; diagnose GitHub Actions settings and rerun only after resolving the underlying cause. Do **not** declare builds green from these attempts.

## Production prerequisites / rollback

- Identify and back up the current INNTIME shop, its data, files, DNS and delivery/payment flows.
- Validate business requirements against the live storefront: 1-hour/Quebec-wide service, scheduling, minimum order, promotions and post-checkout payment.
- Verify signed webhooks and payment recovery using Stripe **test** keys before enabling any live charge. A Supabase project clearly dedicated to INNTIME was **not** identified in the connected project's project list on 2026-10-14; do not repurpose another product's database without approval.
- Verify real delivery and notifications; ensure vendor scoping and server-side authorization.
- Only after explicit production-target configuration: deploy a release, verify TLS, homepage, order flow, Stripe callbacks and release commit SHA.
- Keep the old site and data intact until the new release is accepted; restore original DNS/application release if health or order flow fails.

**Actual deployment status (2026-10-15):** GitHub code is pushed; public domain cutover is NOT confirmed and must not be marked done. The public storefront still displays the legacy INNTIME checkout promises, and `/api/public/health` did not return a verifiable release fingerprint during the public check.
See `docs/INNTIME_DEPLOYMENT.md` for the earlier detailed handover.
