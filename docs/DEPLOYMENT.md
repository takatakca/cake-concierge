## 20 décembre 2026 — formats de recherche · Codex · #6

Contrôle local du module TypeScript avec Vitest 4.1.12 et catalogue simulé. Aucune importation ni preuve de production.

## 20 décembre 2026 — état de la recette import

Les contrôles de stock utilisent un export synthétique et une capture du SQL. Le workflow de publication reste manuel sur la cible autorisée. Le magasin WooCommerce actuel et les conditions de sortie figurent dans le registre du projet.

## Latest release verification — 2026-12-14 08:54 EST

- PR #6 branch latest code/test SHA 7cc0254582e23c6b4e8da48cbcb2b6f5cd50a60a; PR OPEN/DRAFT/UNMERGED. No production deployment or public SHA.
- [49302050083](https://github.com/takatakca/cake-concierge/actions/runs/49302050083): Build 151696630487 and DB 151696630994 both FAILURE with ubuntu-latest, runner_id=0, empty runner/group, steps=[]; deploy 151696711353 SKIPPED. [49301607503](https://github.com/takatakca/cake-concierge/actions/runs/49301607503) same pre-step failure. No source test failure established. Official status Actions operational/no Dec14 incident.
- Contact and bakery partnership forms are disabled until receiving backend exists; no success alert, no submission. a0f3edb9 hardens catalogue/detail stock availability. Static harnesses 13/13 and 18/18; no Bun build/Postgres.
- Public inntime.ca remains WooCommerce store; /api/public/health and target subpath unavailable to web reader, no HTTP status/title/SHA. Do not replace current shop.
- Release gates unchanged: authentic CSV + active bakery UUID; authorized DB/host; restore-tested backup/rollback; catalogue/price/tax/stock/delivery/payment parity; exact-SHA owner approval and protected environment; public health SHA and authorized commerce acceptance. No DNS, secrets, production data, payment, order, courier or email actions.

---

## Latest release verification — 2026-12-14 08:46 EST

- PR #6 branch code/test SHA a0f3edb9c0d95c043a1d4bff3478efc6cec674e9; PR remains OPEN/DRAFT/UNMERGED. No production deploy or public release SHA.
- [run 49294057828](https://github.com/takatakca/cake-concierge/actions/runs/49294057828), exact SHA fdc6f3cbb8f38ff18fdb637a3ceae88ded6e462b: Build 151671582466 and DB 151671582686 both FAILURE, ubuntu-latest, runner_id=0, runner_name blank, runner_group_id=0, runner_group_name blank, steps=[]; started 13:15:42Z and completed 13:19:12Z/13:18:58Z. Deploy 151673908537 SKIPPED. Step API empty; logs 404 BlobNotFound.
- [run 49300599683](https://github.com/takatakca/cake-concierge/actions/runs/49300599683), exact code/test SHA a0f3edb9c0d95c043a1d4bff3478efc6cec674e9: DB 151691569814 and Build 151691570429 both FAILURE, ubuntu-latest, runner_id=0, runner_name blank, runner_group_id=0, runner_group_name blank, steps=[]; started 13:45:32Z, completed 13:45:38Z/13:45:40Z. Deploy 151691664103 SKIPPED. Step API empty; log retrieval 404 BlobNotFound.
- Workflow deploy remains gated to manual workflow_dispatch on main, exact approved SHA, owner approval variables and protected production environment. PR CI never deploys.
- Public catalogue/detail route correction in a0f3edb9: fail closed on unknown/out-of-stock and managed zero/missing stock, dynamic BackOrder/InStock/OutOfStock schema, product route keyed remount. Exact helper checks 18/18; no Bun build, database or production verification.
- Public root https://inntime.ca/ still shows the WooCommerce cake shop, $36–$37.25 Strawberry Shortcake and payment-after-checkout promise. /api/public/health and https://takatak.ca/cake-concierge/ not retrievable via web; no status/title/SHA. Do not replace current store.
- Release gates unchanged: authentic CSV + active bakery UUID; authorized DB/host; restorable backup/rollback; real catalog/price/tax/stock/delivery/payment parity; exact-SHA owner approval and protected environment; public health SHA and authorized commerce acceptance. No DNS, secrets, production data, payment, order, courier or email operations.

---

## Latest release verification — 2026-12-14 08:10 EST

- Current PR branch code/test SHA f35f4df806be3fef31e2a9f2422f58727d19ee02; PR #6 OPEN/DRAFT/UNMERGED. No production deployment or public SHA.
- [49280381733](https://github.com/takatakca/cake-concierge/actions/runs/49280381733): raw jobs API Build 151621356460 + DB 151621357241 each completed FAILURE in ~2s, labels ubuntu-latest, runner_id=0, runner_name empty, runner_group_id=0, runner_group_name empty, steps=[]. Job logs_url null; steps endpoint []; log fetch 404 BlobNotFound. Workflow uses GitHub-hosted ubuntu-latest. GitHub Status on 2026-12-14 reports All Systems Operational and Actions operational ([status](https://www.githubstatus.com/)); no matching current public incident. Runner inventory endpoint is not allowed by the connected GitHub reader, and no runner administration action is available. Exact root cause beyond pre-step runner allocation remains unknown.
- Latest exact-code run [49293726273](https://github.com/takatakca/cake-concierge/actions/runs/49293726273) PENDING with zero jobs at last check. Previous pending runs cancelled by newer pushes before job creation; the workflow's concurrency group serializes the branch. Do not call those code failures.
- Importer hardening: 6b22f975, 7fd31288, d4b6f53, 18fe33f; tests through f35f4df. Exact fetched source mock harness 46/46; no full Bun, PostgreSQL or live data validation.
- Public web crawl today at https://inntime.ca/ still shows the WooCommerce cake storefront/catalogue and legacy payment-after-checkout terms. Web reader cannot open /api/public/health or takatak.ca/cake-concierge/; container curl exit 6 (environment DNS resolution), so no HTTP status/title/SHA. No public DNS outage inferred; do not replace the existing shop.
- Remaining gates: authentic WooCommerce export + active bakery UUID; authorized production DB/host; restore-tested backup/rollback; product/variant/price/tax/stock/delivery/payment parity; exact-SHA owner approval and protected environment; public health SHA and authorized commerce acceptance. No DNS, secrets, production data, payment, order, courier or email operations.

---

## Latest release verification — 2026-12-14 08:03 EST

- Current PR branch code/test SHA f2676a6ffe73bdc7f5a43071913ca02f579e1fef; PR #6 remains OPEN/DRAFT/UNMERGED. No production deploy or public release SHA verified.
- Actions 49280381733: Build/Database jobs were completed FAILURE in ~2 seconds with ubuntu-latest, runner_id=0, empty runner_name/group, steps=[]; deploy skipped. Job logs_url null; step endpoint empty; log retrieval 404 BlobNotFound. This is before checkout/build/test and does not prove a source-level test failure. Latest exact-head run 49292478934 is PENDING with zero jobs returned at last read. Workflow deploy requires workflow_dispatch on main, approved_sha matching github.sha, owner approval SHA, domain decision cake-concierge and production environment; PR CI cannot deploy.
- Importer stock hardening: commit 6b22f975; tests through f2676a6; exact fetched-source mocked assertions 35/35. No full Bun CI, PostgreSQL, production DB or live import proof.
- Public read-only: web crawl today at https://inntime.ca/ still shows WooCommerce cake catalogue and old payment-after-checkout terms. Web reader cannot open https://inntime.ca/api/public/health or https://takatak.ca/cake-concierge/; container curl fails DNS resolution in this environment (exit 6), so no HTTP status, title or public SHA. Do not infer public DNS failure or cut over the existing shop.
- Release gates unchanged: authentic WooCommerce export + active bakery UUID, authorized DB/host, independent restorable backup/restore/rollback, product/variant/price/tax/stock/delivery/payment parity, Matt's exact-SHA approval, protected environment, public health SHA and authorized commerce acceptance. No DNS, secret, production data, payment, order, courier or email actions.

---

## Latest release checkpoint — 2026-12-13 18:18 EST\n\n- Exact latest source code on PR #6 branch: `49041017fac9278b25e44e51550051e0a8fadfdd`; PR remains OPEN/DRAFT/unmerged. The documentation update is not a release.\n- Exact-source workflow [49178040406](https://github.com/takatakca/cake-concierge/actions/runs/49178040406) concluded FAILURE. Closely preceding runs [49177280109](https://github.com/takatakca/cake-concierge/actions/runs/49177280109) and [49177508249](https://github.com/takatakca/cake-concierge/actions/runs/49177508249) showed Build/Database jobs with `runner_id=0`, zero steps, and the Cloudflare deployment SKIPPED. No full CI certification exists for `49041017fac9278b25e44e51550051e0a8fadfdd`.\n- Previous SUCCESS run 48859650551 applies to older source `5bb92f0e839a7743b7d260b138898a920f391312` only.\n- Public verification could not retrieve `https://inntime.ca/` or `https://inntime.ca/api/public/health`; no release SHA is verified at the domain. Do not claim deployed/LIVE.\n- Deployment gates are unchanged: exact-SHA owner approval, protected production environment, authorized hosting/Cloudflare and production database, authentic WooCommerce export + active bakery UUID, verified restorable backup/rehearsal/rollback, catalogue/pricing/tax/inventory/delivery/payment-policy parity; after deployment, public HTTPS health must report the exact approved SHA.\n- Cloudflare deploy remains skipped. No workflow dispatch, DNS action, deployment, production data write, charge, order, courier booking or customer email was performed.\n\n---\n\n## Live release checkpoint — 2026-12-13 18:13 EST\n\n- Current PR #6 branch HEAD: `5d21b8a16dc8a4d4dd9a14065af0c8ac9c4a23c1`; PR remains OPEN/DRAFT/unmerged. No main update or deployment was performed.\n- Exact-head Actions run [49177280109](https://github.com/takatakca/cake-concierge/actions/runs/49177280109), attempt 2: Build `151281928043` and Database `151281927696` have `runner_id=0`, `steps=0`, finish in about 2–3 seconds and expose no logs; Cloudflare deploy `151281942766` is SKIPPED. Runner/Actions availability is the immediate CI blocker; exact source is not CI-certified.\n- Earlier green run [48859650551](https://github.com/takatakca/cake-concierge/actions/runs/48859650551) proves only older SHA `5bb92f0e839a7743b7d260b138898a920f391312`; it must not be attributed to current HEAD.\n- Public verification did not retrieve `https://inntime.ca/` or `https://inntime.ca/api/public/health`; no release SHA is confirmed at the domain. Do not claim deployment or LIVE.\n- Manual release gates remain unchanged: exact SHA owner approval and matching release variables/domain decision; protected production environment; authorized hosting/Cloudflare and production database; authentic WooCommerce CSV + active bakery UUID; verified restorable backup, restore rehearsal and rollback; product/pricing/tax/inventory/delivery/payment-policy parity; deployment then public HTTPS health SHA proof. A PR CI success alone is not LIVE acceptance.\n- Cloudflare deploy stayed SKIPPED. No workflow dispatch, DNS operation, deployment, production migration/write, charge, order, courier booking or customer email occurred.\n\n---\n\n## Contrôle de publication — 2026-12-13 11:14 EST

- Exact source CI run 48859650551 SUCCESS on `5bb92f0e839a7743b7d260b138898a920f391312` (Build 54/0, TypeScript, Worker/customer pages, mobile and disposable Postgres checks passed). Cloudflare deploy job `150250643758` SKIPPED.
- PR #6 current HEAD `8a21e9e7d7a2f08c868fe004f3feaa668ea0de58` is six docs-only commits after that tested application source; no app source changed in those six commits. PR remains open/draft/unmerged.
- Artifact `inntime-build` ID `16562033374`, 1,619,803 bytes, SHA-256 `e259c2373032aa795a4b1cb9f4598ecbde8af1b807bc920c04f26a0c89bef269`.
- No public release SHA verified. No deploy, database write/migration, DNS, payment, order, courier operation or email. Keep manual owner-controlled release gates unchanged.

---

## 2026-12-11 — Localization-only continuation; no production state change

- New Cart/Devis FR/EN/ES source changes at `5bb92f0e839a7743b7d260b138898a920f391312` are awaiting Actions run 48859650551; the previous green run is on older source 0d284360. No deployment job was requested or dispatched; source-only release status is unchanged.
- Existing manual-only production release requirements remain unchanged: exact owner-approved SHA, authorized target/environment, real catalogue and active bakery UUID, verified backup/restore/rollback, product/pricing/delivery/payment-policy parity, and post-release public HTTPS SHA verification.
- No public production release, production data operation, DNS change, payment, order, courier operation, email or other external notification occurred.

**Signed — ChatGPT GPT-6.**

## 2026-12-11 — Exact-head CI and production status

- PR #6 `0d284360f45f67be350d348c0b1df8b7444c15fc` exact-head Actions [48674239289](https://github.com/takatakca/cake-concierge/actions/runs/48674239289) is **SUCCESS**. Build + 53 tests + audit + build + TypeScript + Worker/page smoke + 320/390px mobile checks + artifact upload all succeeded; disposable database migration/tenant/checkout/importer job succeeded.
- Cloudflare production deploy job 149612830102 is **SKIPPED**. No deployment, DNS change, production database migration or production data write took place. The exact build artifact is `inntime-build` ID 16467669610 (1.62 MB; SHA-256 `db13cd5c5bd69cf766bd6e664d246ed1097d4eb734a9c8dbfb26568dd08aa830`).
- The current workflow requires a manual `workflow_dispatch` on main with the explicit SHA and approval reference, owner-controlled matching release SHA/domain-decision variables, Cloudflare target and credentials, protected production environment, plus a post-deploy HTTPS `/api/public/health` response matching that SHA. A PR green check or push is not deploy authority.
- Matt's 2026-12-08 project intention is recorded in `docs/DOMAIN_CONFLICT.md`: Cake Concierge is the intended app for `inntime.ca`. That does not authorize replacing the existing WooCommerce shop.
- Last verified site observation (2026-12-10) was the legacy WooCommerce page; the fresh 2026-12-11 fetch and environment DNS attempt could not verify the live hostname/health endpoint. No public SHA-matching Worker release is confirmed.
- Production prerequisites remain: authentic WooCommerce CSV + active bakery UUID; authorized production DB/project and host/runtime; verified host ownership; restorable offsite WooCommerce backup, restore rehearsal and rollback; actual product/price/inventory/zone/payment-policy parity; explicit exact-SHA owner release approval.
- Do not enable Stripe LIVE, Uber Direct, SMTP/SMS or other commercial providers as an agent action. This instruction excludes email, payment, purchase and real-order operations. No external action is authorized.



## 2026-12-10 — Current production release status

- Main deployment workflow remains manual-only for Cloudflare production: exact approved SHA, owner approval reference, owner-controlled release SHA/domain variables, configured production environment and public HTTPS health check are required. A push or green PR workflow never deploys.
- The intended project for `inntime.ca` is recorded as Cake Concierge by Matt's 2026-12-08 decision (see `docs/DOMAIN_CONFLICT.md`). This does not authorize cutting over from the current WooCommerce storefront.
- Live root page was read-only checked on 2026-12-10 and still shows the legacy WooCommerce cake store. No matching Worker SHA was verified at the hostname. The API endpoint was not independently retrievable in this session; prior project handoff records 404. No current production release is proven.
- Current code-only CI repair is `dc7f0675ef1d70417dc15c89c33a65c36dc5f602`; run 48673485153 passed Build application and Database jobs, with Cloudflare deploy skipped. Later continuity-note commits create a separate queued PR run for the final documentation head; verify it before asserting exact current branch-head CI is green.
- Owner prerequisites remain: authentic WooCommerce CSV and active bakery UUID; approved production DB/project and runtime access; known hosting owner; independent backup and restore/rollback proof; parity for inventory, prices, products, delivery coverage and payment promises. Never replace current data or host without explicit authority.
- This user task prohibits external operations and real orders, so no Stripe, Uber, email/SMS, DNS, purchase, payment, order or production migration is to be initiated as part of this session.

# INNTIME.CA — Deployment runbook

## 2026-12-21 — PR #7 CSV correction

- PR #7 parser correction is source-only; no new deployment or live SHA verification. Do not release without the exact-SHA CI and manual production gates below.

## 2026-12-06 — Hard release gates (supersedes earlier auto-deploy assumptions)

1. Resolve the **domain collision** with separate `takatakca/INNTIME.CA` (Pizza Inntime). The current public `inntime.ca` serves the legacy cake-delivery WooCommerce site. Matt must choose which implementation is entitled to the hostname and approve the individual release; no DNS changes beforehand. See `docs/DOMAIN_CONFLICT.md`.
2. This repository's Cloudflare job may only run from **manual** `workflow_dispatch` on `main`; inputs `approved_sha` and `approval_reference` must be supplied. Exact SHA must match both current `github.sha` and repository variable `INNTIME_OWNER_APPROVED_RELEASE_SHA`, plus `INNTIME_DOMAIN_OWNER_DECISION=cake-concierge`, `INNTIME_DEPLOY_TARGET=cloudflare`, production secrets and the approved HTTPS health URL. Require Matt-controlled production environment reviewer approval; source cannot prove who changed a repo variable.
3. `scripts/assert-live-readiness.cjs --enforce` blocks the deployment while public commerce routes still import `@/data/mock`. `--audit` reports these blockers without affecting development CI. No synthetic Uber estimates or mock inventory writes in production regardless of stale development flags.
4. CI build + isolated Supabase migration tests are necessary but **not LIVE acceptance**. Obtain the actual Supabase project, approved host, WooCommerce backup and verified restore procedure; reconcile real products, cash-on-delivery/payment-after-checkout commercial promises, delivery area and inventory before touching the live domain.
5. No purchases, real charges/refunds, customer messages, emails/SMS, provider courier bookings or other external sends without Matt's explicit approval **for that specific operation**. Do not enable live Stripe/Uber/AI operations as an agent action through a general feature flag.
6. Verify the published release SHA at the final public hostname and capture an approved customer order, merchant fulfillment, payment and delivery reconciliation **only after** item-specific owner authorization. Until then, production status remains **not deployed from this repository**.


## 2026-12-05 — Worker verification and database rollout

CI runs the repository migrations on disposable Supabase Postgres and checks the built Worker fingerprint, catalog and cart. The production job now verifies its generated build and publishes the Worker with `.output/server/wrangler.json` and the existing name `inntime-ca`. The configured HTTPS endpoint must then return the released SHA. The job depends on both database and build checks.

Coordinate migrations `20261206000100` and `20261206000200` with the matching application version on the intended database. Old checkout code writes as the customer; the new release uses the server-only transactional RPC. For a target already running this application, drain writes for the paired rollout and verify the database/application restore point before switching traffic. Public WooCommerce hosting, data migration and provider acceptance are tracked in [issue #5](https://github.com/takatakca/cake-concierge/issues/5).

## Pull-request release boundary — 2026-12-05

**Hosted verification:** [run 47489624967](https://github.com/takatakca/cake-concierge/actions/runs/47489624967) completed successfully at 2026-12-05 06:35 UTC on workflow source `4021d00c62ee39e5bf90f37f3e5c93fce6833837`: locked install, security tests, build, strict typecheck and artifact upload all ran successfully on a real hosted runner; Cloudflare deployment was skipped. The `inntime-build` artifact is actually present: ID `15919662819`, 3,510,256 bytes, SHA-256 `301883530a84abd03d83d29c3f65c05bf8818bdbd5e2518b9eaa27faa9c71cc1`. Verify the subsequent documentation head's checks before merge.

The fresh initial run exposed an empty-artifact warning because `.output/` is hidden. The workflow now includes hidden files only under the existing `dist/` and `.output/` build paths and treats missing output as an error. The generated local bundle contained 214 files and no dotenv files or nested dotfiles; no application source or credentials were added to the artifact scope.

PR [#3](https://github.com/takatakca/cake-concierge/pull/3), workflow commit `4021d00c62ee39e5bf90f37f3e5c93fce6833837`, runs the existing build/tests/typecheck on pull requests to main. Each ref has its own concurrency group. Cloudflare publication requires all three conditions: event is `push` or `workflow_dispatch`, ref is `refs/heads/main`, and `INNTIME_DEPLOY_TARGET=cloudflare`. A PR or manual run on another branch is verification-only, even when the target variable is configured.

The existing production environment, credentials, approved HTTPS health URL and exact release-SHA verification remain mandatory. No target/provider flag or secret was changed. Current local validation passed locked install, 33 tests, the existing Cloudflare build and strict typecheck; the source repair does not constitute a deployment. Historical October runner notes below must be read with the current PR's hosted CI evidence.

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

## Uber Direct dispatch gate and reconciliation

- Source now reserves a unique delivery row **before** the Uber `/deliveries` API call; a duplicate reservation returns the existing local record. When Uber returns an error/timeout, do **not** retry blindly. An unknown external outcome must be checked in the authorized Uber dashboard first.
- Before `ENABLE_UBER_DIRECT=true`, validate the required current quote ID, quote expiration, pickup/dropoff address formats, fees in CAD, callback signature, actual returned delivery ID and provider statuses in an isolated test integration. Current provider payload and courier economics are **not certified**.
- Test concurrent vendor dispatch and intermittent provider/DB failures, including that an ambiguous response leaves a retriable-by-operator audit rather than generating a second paid courier. Never delete real-provider delivery reservations merely to force a retry.

## Full Stripe refund checklist — REQUIRED before enabling live

- Refund action is currently admin-only (staff/support cannot initiate). Test from the INNTIME admin order-detail screen with a captured **Stripe test** charge and matching Supabase `payments` row.
- Verify full refund from `vendor_pending`: exactly one `re_...` Stripe refund, correct `refunds` ledger `order_id` / `payment_id` / admin `initiated_by`, and order marked `refunded` **only** after Stripe status `succeeded`. Test duplicate-click / network retry returns the same refund id and does not create a second credit.
- Verify refund webhook replay and delayed update; an existing admin note must not be lost and earlier `pending` events cannot downgrade an already `succeeded` refund. Manually inspect non-eligible order statuses.
- Verify ineligible cases: previous refund/partial refund, unsettled payment, incorrect amount/currency, already dispatched courier, unauthorized vendor/support user, and missing provider secrets.
- Verify pending refunds block merchant order updates and courier dispatch before enabling production fulfillment.
- `INNTIME_ENABLE_LIVE_REFUNDS=false` is the default. Only the approved secure **server runtime** may enable it after test evidence, support/chargeback handling, alerting, backups and rollback are documented.
- All October 16 refund code is **unverified in real Stripe/Supabase environments** and CI currently fails before runner assignment. Do not claim production safety or toggle the live flag.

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
