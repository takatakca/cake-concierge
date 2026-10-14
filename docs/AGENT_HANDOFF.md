# INNTIME.CA — Agent handoff

**Last updated:** 2026-10-14
**Repository:** https://github.com/takatakca/cake-concierge
**Default / release branch:** `main`
**Latest tested code commit at this handoff:** `42f1014dabef39aca393058e544832a4f81ed6cb` (generated TanStack routes before strict TypeScript check). **Latest worklog commit:** `6c3de424c5e7344071290c3302dfe6296b84bbbe`. Documentation was pushed afterward; query GitHub HEAD for the current final SHA.

## Read first

`AGENTS.md`, `WORKLOG.md`, `docs/PROJECT_STATUS.md`, `docs/TASK_QUEUE.md`, `docs/DEPLOYMENT.md`, `docs/DECISIONS.md`, `docs/INNTIME_DEPLOYMENT.md`. Inspect open PRs, recent commits and Actions runs before acting.

## Last completed task

Hardened Stripe webhook handling in `src/routes/api/public/webhooks/stripe.ts`, extracted signature and payment-intent validation to `src/lib/stripe-webhook-security.ts`, added Bun regression tests and CI test step, and fixed a race where the same delivery quote could be claimed by two simultaneous checkout requests. Removed unused unsafe order and duplicate PaymentIntent endpoints, reconciled Stripe refunds/disputes against the original payment record, added `/api/public/health` with the release SHA, assigned Worker name `inntime-ca`, and added all required continuity documents. All source changes are pushed to `main`.

## Currently in progress

**Latest code pipeline is green:** run `38623051514` completed success for commit `42f1014d` with `bun test tests/` (**15 tests**), `bun run build`, `bunx tsc --noEmit` and artifact upload all successful. The Cloudflare deploy job was skipped because the target was not enabled. Subsequent commits updated documentation only; confirm the current HEAD workflow result and inspect any newer code before continuing.

## Files changed in this session

- `WORKLOG.md`
- `src/lib/stripe-webhook-security.ts` (new)
- `src/routes/api/public/webhooks/stripe.ts`
- `src/lib/checkout.functions.ts`
- `tests/stripe-webhook-security.test.ts` (new)
- `.github/workflows/inntime.yml`
- `docs/PROJECT_STATUS.md` (new)
- `docs/TASK_QUEUE.md` (new)
- `docs/DEPLOYMENT.md` (new)
- `docs/DECISIONS.md` (new)
- `docs/AGENT_HANDOFF.md` (new)
- `src/lib/orders.functions.ts` (deleted: client-price trust)
- `src/lib/stripe.functions.ts` (deleted: duplicate PaymentIntent path)
- `src/routes/api/public/health.ts` (new)
- `wrangler.jsonc` (worker renamed)
- `AGENTS.md` (handoff requirement)
- `src/routes/_authenticated.orders.$orderId.tsx` (authenticated order/payment refresh every 10 seconds)

## New source and configuration in this resumed session

- `src/lib/payment-recovery.functions.ts`: authenticated customer-only recovery of existing Stripe intent and idempotent setup after interrupted API writes.
- `src/routes/_authenticated.orders.$orderId.tsx`: recover-payment form and French payment states; polling continues until terminal order state.
- `src/lib/checkout.functions.ts`, `src/lib/payment-recovery.functions.ts`, `src/lib/live-payment-policy.ts`: explicit opt-in for live charge and rejection of demo/missing or mismatched courier quotes.
- `tests/live-payment-policy.test.ts`, `tests/google-oauth.test.ts`, existing Stripe security tests: **15 passing** under CI.
- `src/lib/google-oauth.ts`, `src/routes/login.tsx`, `src/routes/signup.tsx`: standard Supabase Google OAuth and redirect origin guard.
- `src/integrations/lovable/index.ts`: removed obsolete OAuth broker.
- `.github/workflows/inntime.yml`: all Bun tests, build, strict TypeScript verification after TanStack route generation; production deployment still gated.
- `.env.example`, `README.md`, `docs/PROJECT_STATUS.md`, `docs/TASK_QUEUE.md`, `docs/DEPLOYMENT.md`, `docs/DECISIONS.md`, `WORKLOG.md`: updated behavior and blocked integrations.

## Verification actually performed

- Verified GitHub repo write permission and branch `main`; no open issues or PRs found.
- Reviewed last development log, legacy production gaps and current source implementation.
- Inspected successful GitHub Actions run `38623051514`, SHA `42f1014d`, including 15 Bun tests, Vite build, strict TypeScript typecheck and artifact upload. TypeScript initially failed because the generated route tree missed `/api/public/health`; reordered CI to build before type checking; rerun passed.
- Verified Supabase migrations permit `payment_failed -> pending_payment -> paid` and webhook event ID has a partial unique index.
- Verified current public domain still presents legacy INNTIME catalog, 1-hour delivery promises and post-checkout payment. Domain switch to GitHub implementation remains **unverified**.
- Commands wired into CI: `bun install --frozen-lockfile`, `bun test tests/stripe-webhook-security.test.ts`, `bun run build`. Running these against the newest SHA must be confirmed from Actions; do not fabricate local test results.

## Open risks / errors

- Later documentation commits may have queued/cancelled workflows; the latest code revision `42f1014d` was fully tested. Check HEAD run as normal; do not report production deployment without an HTTP version fingerprint.
- Stripe event failure and recovery must be tested end-to-end with test credentials and a real isolated Supabase project; no live payment proven. A customer-owned payment recovery endpoint exists, but the actual provider/webhook callback flow is not yet exercised.
- The webhook's audit-based duplicate gate avoids most replays but is not a distributed transactional lock; concurrency and crash-recovery hardening may still be needed.
- Delivery quote claims after order creation may leave a cancelled audit order when another tab wins; this is intentional safety until one-transaction reservation is implemented.
- Catalogue is demonstration-oriented and not parity-verified with live production business terms.
- Existing domain, DNS, runtime adapter and target secrets are not available to this session. Connected Supabase projects did not show a project clearly dedicated to INNTIME; do not use another product's DB. Historical tracked `.env` demands secret rotation.
- Public `https://inntime.ca` was checked again 2026-10-14; it still advertises one-hour delivery, province-wide service and post-order payment. `https://inntime.ca/api/public/health` could not be verified as the new app's JSON release fingerprint. No cutover proof.
- Google OAuth is implemented via Supabase SDK, but the Google provider configuration, allowed return URLs and complete OAuth callback have not been tested against the intended Supabase project. The original Lovable Vite preset and preview storage are still present in the app; only the obsolete cloud-auth OAuth module was removed.
- Real customer notifications, guest checkout, payment settlement/reconciliation, Uber Direct dispatch and TAKATAK entitlements remain unverified/incomplete.

## Deployment reality and access needed

- **GitHub:** changes on `main`; CI builds automatically. Cloudflare deployment job only runs if explicitly configured via `INNTIME_DEPLOY_TARGET=cloudflare`.
- **Live domain:** https://inntime.ca continues to serve the old storefront (checked 2026-10-14). **No deployment of the new app has been confirmed.**
- **Access needed for cutover, not to be stored in Git:** actual target-host access/configuration, DNS owner, backup, Supabase project authorization and service role, Stripe test/live and webhook signing setup, operational Uber Direct and notification provider credentials.
- Never print or commit credentials.

## Exact next action

1. Open https://github.com/takatakca/cake-concierge/actions, verify the latest HEAD run (code run `38623051514` was green; newer docs-only commits may have their own runs) and retrieve failure logs if needed.
2. Fix any test/type/build failure and push a new commit.
3. With the intended isolated Supabase project and Stripe test environment approved, validate a full Google login, existing-order PaymentIntent retry, signed payment success/failure/refund webhooks and correct RLS checks. Finish notification/vendor flow; update `docs/TASK_QUEUE.md` and `WORKLOG.md`.
4. Identify production host/configuration without touching the live shop; enable deployment only when correct adapter, runtime credentials, backup and parity are validated.
5. Update this handoff with the newly confirmed SHA/run/deployment evidence at the end of each session.

Do not restart the project or state 100% completion before the live cutover and payment/delivery tests succeed.
