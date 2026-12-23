## 20 décembre 2026 — formats de recherche · Codex · #6

Comparer les mesures numériques complètes dans le filtre et le classement. Une recherche de 8 pouces ne doit pas sélectionner 18, 8,5 ou 8.5.

## 20 décembre 2026 — priorité des champs WooCommerce de disponibilité

Lire le champ de stock moderne, puis l’ancien indicateur sur la variation. Hériter de l’état du parent lorsque les deux champs de la variation sont absents. Les règles existantes de gestion de quantité et de réapprovisionnement continuent de s’appliquer.

## 2026-12-14 — Public forms remain disabled until a real receiver exists

- Contact and bakery-partnership forms must not show a success message or accept submission until an authorized receiving backend is configured and verified.
- The current public forms now disable all fields and submit controls, prevent browser submission, and state explicitly that no message/request is sent. No external message or email is sent.
- Static boundary tests in tests/public-submission-boundary.test.ts; exact-source static harness 13/13. This is not a full Bun build or a live form integration test.

---

## 2026-12-14 — Public catalogue availability must fail closed

- Public product/bakery catalogue reads accept only active variants with explicit `instock` or `onbackorder` status. Managed in-stock variants require a positive safe-integer quantity. Unknown/missing/outofstock states and managed zero/missing/invalid quantities are not advertised as available.
- Explicit onbackorder variants remain visible. Product structured data reports BackOrder when all listed variants are on backorder, InStock when at least one is in stock, and OutOfStock when the list is empty.
- Product detail state is keyed to product identity so variant/options/message/gallery selection cannot carry across navigation to another product. Bakery detail shares the same public catalogue loader.
- Regression coverage in tests/catalogue-availability.test.ts; 18 exact-helper harness assertions passed. No Bun build, PostgreSQL or production DB acceptance. Validate against authentic WooCommerce export before import.
- No production DB write, merge, deploy or live-store modification; PR #6 remains draft.

---

## 2026-12-14 — Fail closed for WooCommerce inventory imports

- Accept only stock states instock/outofstock/onbackorder; reject unknown stock states, invalid Manage stock? flags, invalid backorder policy and onbackorder combined with explicit no-backorders.
- Simple products without stock status/legacy In stock? signal are inactive. Managed stock without a numeric quantity is inactive.
- Variable product parent publication is independent of parent stock; final parent availability requires at least one active variation.
- When the parent manages stock, variations inherit parent-managed quantity/policy even if the variation's Manage stock? flag is 0. When the parent does not manage stock, its stale quantity is not inherited as a managed variation quantity. Explicit child stock status still takes precedence.
- Regression coverage includes parent-managed zero stock, unmanaged parent quantity, missing managed quantity, invalid statuses/flags and backorder inconsistency. Exact-source mock checks are not PostgreSQL or production acceptance. Validate these semantics against authentic WooCommerce export before import.
- No production DB write/import, merge or deploy; PR #6 remains draft.

---

## 2026-12-14 — Catalogue inventory import must fail closed

- Accept only WooCommerce stock states instock/outofstock/onbackorder; reject unknown status, unknown manage-stock flags, unknown backorder policy, and onbackorder combined with an explicit no-backorders policy.
- A simple product with no stock status or legacy In stock? signal is imported inactive. Never treat unknown stock as available.
- Variable product parent publication is retained independently of parent stock; final availability requires at least one active variation. A variation with blank stock fields may inherit parent-managed stock fields, while explicit child values take precedence.
- Regression tests cover invalid statuses/flags/policies, missing stock state, variable-parent/variation availability and parent-managed stock inheritance. Exact-source mocked checks are not PostgreSQL or production acceptance. Validate these assumptions against the authentic WooCommerce export before import.
- No production DB write/import, merge or deploy. PR #6 remains draft.

---

# INNTIME.CA — Decision log

## 2026-12-11 — CI green does not remove owner release gates

- Run [48674239289](https://github.com/takatakca/cake-concierge/actions/runs/48674239289) passed on the exact reviewed PR head `0d284360f45f67be350d348c0b1df8b7444c15fc`: 53 Bun tests; public source audit with no preview catalogue imports; build; TypeScript; Worker/page/mobile verification; disposable Supabase migrations, webhook/checkout/RLS tenant checks and disposable CSV importer tests. Artifact `inntime-build` ID 16467669610 was uploaded. Cloudflare deploy was skipped.
- The CI CSV fixture contained three synthetic test rows in temporary Postgres; it is not the authentic WooCommerce export and does not satisfy the production import task.
- PR #6 remains draft/open. Do not merge/deploy based on CI alone.
- Code/UI backlog corrected: language picker/persistence and mobile help geometry are present/tested, but translations are partial; privacy/optional storage UI exists but officer contact and legal review are incomplete; discount popup and functioning quote/SMTP path are absent/disabled; no verified slots/corporate/repeat/gift-card flows.
- Google Drive connection was disabled by administrator during this session; no Drive file write is claimed. Prior Drive decision evidence remains documented; synchronize Drive only when a permitted connection is restored.
- No email sent, payment, order, courier booking, purchase, production write, DNS change, secret edit, deployment, deletion, logout or reset.


# INNTIME.CA — Decision log

## 2026-12-10 — CI repair validation

- The Chromium temporary-profile cleanup fix in `scripts/verify-mobile-storefront.mjs` was validated by Actions run [48673485153](https://github.com/takatakca/cake-concierge/actions/runs/48673485153) on code SHA `dc7f0675ef1d70417dc15c89c33a65c36dc5f602`: Build application and isolated Database jobs both succeeded, including Worker/mobile verification and artifact upload; Cloudflare production deploy was skipped.
- Follow-on commits only update the worklog/status/queue/handoff/runbooks/competitor record; the latest docs-only branch head still requires its own queued run to finish before claiming exact-head CI green.
- This does not change the release decision: no production deploy, live order/payment/courier operation, external message, production SQL write, DNS or secret change was permitted or performed.


## 2026-12-10 — Domain intention vs production release authority

- The 2026-12-08 owner note in `docs/DOMAIN_CONFLICT.md` records Matt's choice that **Cake Concierge** is the intended app for `inntime.ca`, rather than the separate Pizza Inntime repository. This resolves the intended-project question only.
- It is not approval to displace the currently running WooCommerce cake store, change DNS, migrate data, modify production DB, deploy, or alter operational providers. Require an independent restorable backup, verified rollback, actual catalogue/business promise parity, authorized host/database and an exact-SHA production release approval.
- Keep the production workflow manual-only and continue to require a SHA that matches the owner-approved value and a protected environment. A PR CI pass is not live readiness or cutover authority.
- Session code change: the mobile verification script now retries transient Chromium profile cleanup failures after the browser exit. Latest exact-head run must be checked before the branch can be considered CI-green.
- No real orders, charges/refunds, courier bookings, customer/vendor messages, external provider operations, secret changes, production writes, DNS or deployment were initiated.

## 2026-12-21 — PR #7 CSV correction

- Reject non-delimiter characters after a closed quoted CSV field rather than silently changing merchant catalogue values. Valid empty quoted fields remain supported. No production data touched.

## 2026-12-06 — LIVE only; domain owner and individually authorized external operations

- The 2026-12-06 instruction by Matt prohibits **agent-initiated** purchases, provider charges/refunds, courier dispatches and messages or other external sends without his explicit approval for **each** action. No silent or blanket authorization. Read-only production observations and source pushes are distinct from external commercial operations.
- A dedicated public repo, `takatakca/INNTIME.CA`, owns a **Pizza Inntime** restaurant site proposal for `inntime.ca`; this conflicts with the `cake-concierge` cake-delivery application. Both repos are real and separate; do not merge them or treat the older Drive register alone as proof of DNS/host assignment. Matt must decide before any cutover.
- The public `cake-concierge` UI still contains preview merchant/products/reviews. Even with CI green, fake catalogue or synthetic shipping must never be presented as live inventory. Make production fulfillment fail closed and block deployment while routes import mock commerce records.
- A main-branch push is never release authorization. GitHub Actions now requires manual dispatch, an exact Matt-approved SHA and release reference, confirmed domain ownership variable, production environment protection and a public matching SHA health check.
- Isolated SQL/Worker verification is engineering evidence, not a live order, provider acceptance, merchant inventory parity or production deployment.


## 2026-12-05 — Checkout write boundary

Use one service-role transaction for an order, its delivery quote and priced lines. Bind modifiers to their actual inserted parent line. Keep buyer, bakery-owner and assigned-staff reads under Supabase row policies. Verify the compiled Worker and the proposed database schema on each release; public-domain acceptance includes a matching fingerprint and an actual completed order. [PR #4](https://github.com/takatakca/cake-concierge/pull/4)

## 2026-12-05 — Verify changes before main without publishing PRs

**Hosted verification:** [run 47489624967](https://github.com/takatakca/cake-concierge/actions/runs/47489624967) completed successfully at 2026-12-05 06:35 UTC on workflow source `4021d00c62ee39e5bf90f37f3e5c93fce6833837`: locked install, security tests, build, strict typecheck and artifact upload all ran successfully on a real hosted runner; Cloudflare deployment was skipped. The `inntime-build` artifact is actually present: ID `15919662819`, 3,510,256 bytes, SHA-256 `301883530a84abd03d83d29c3f65c05bf8818bdbd5e2518b9eaa27faa9c71cc1`. Verify the subsequent documentation head's checks before merge.

The fresh initial run exposed an empty-artifact warning because `.output/` is hidden. The workflow now includes hidden files only under the existing `dist/` and `.output/` build paths and treats missing output as an error. The generated local bundle contained 214 files and no dotenv files or nested dotfiles; no application source or credentials were added to the artifact scope.

- Run the existing locked install, security regression tests, build and strict TypeScript verification on pull requests targeting main.
- Scope concurrency by ref so a PR cannot replace a queued main verification. Preserve `cancel-in-progress: false`.
- The Cloudflare deployment job explicitly allows only main-branch push/manual events with the existing configured target. PRs and manual runs from other branches cannot publish.
- Keep application code, lockfiles, provider flags and target configuration unchanged. CI evidence and production/commerce acceptance remain separate.
- Use the current PR run for hosted-runner diagnosis. GitHub's refusal to rerun an October job older than one month does not prove a present billing or runner failure.

## 2026-10-16 — Never blindly duplicate a courier booking

- Supabase `deliveries(order_id)` has a unique index. Reserve the row **before** external Uber API creation; two simultaneous vendor clicks may create only one reservation.
- If the Uber API call fails or times out, do not automatically retry with a fresh request; a courier may already be booked. Retain a failed/ambiguous local reservation for human reconciliation with the provider.
- The admin retry action must never delete an uncertain/failed **real Uber** reservation. Restrict automatic retry to explicit terminal `provider=test`, `is_test=true` records and only an order that is still eligible.
- This is a source safety improvement, not confirmation of Uber provider compatibility, tariff, notification or delivery tracking.

## 2026-10-16 — Admin-only full Stripe refunds (test-first)

- Start with full refunds only on captured/paid orders in `paid`, `vendor_pending` or `preparing`; refuse any existing delivery, previous refund, or inconsistent payment/amount/currency.
- Only an authenticated `admin` or `super_admin` can initiate a refund; a support-only or vendor account is not sufficient.
- Use one Stripe idempotency key per original order: `inntime:full-refund:<orderId>`; preserve the Stripe provider refund identifier and operator justification. Never mistake a pending refund for a finished one.
- Live refunds require explicit separate server-side `INNTIME_ENABLE_LIVE_REFUNDS=true` (off by default), regardless of the live payment charge switch; no live refund until proper E2E proof.
- Signed Stripe `refund.updated` / `charge.refunded` can reconcile the terminal full-refund state; partial, failed and in-transit refunds require manual verification. Block vendor fulfillment and courier dispatch after any refund record.
- This is a *code implementation only*, not a claim that refund automation works in an authorized database or that live Stripe refunds are validated.

## 2026-10-16 — Courier and vendor safety boundaries

- The vendor may manually simulate a courier timeline **only** for an explicit `provider=test`, `is_test=true` delivery. Real Uber Direct milestones must come from the signed provider webhook or authorized operational reconciliation, never merchant click-through.
- Allow vendor owner, super/admin, or assigned `bakery_staff` (checked by server using the authenticated RLS-scoped session). An authenticated user with order visibility does not gain vendor rights, nor does a bare frontend role flag.
- Use compare-and-set on order status when applying vendor transitions; a page loaded earlier must not blindly overwrite a newer state.
- Do not allow merchant rejection of paid orders until refund and settlement are verified: marking `cancelled` without refund leaves the customer charged. Block based on the signed-webhook `paid_at` AND all paid fulfillment statuses. All merchant preparation and delivery actions require webhook-confirmed `paid_at`. This is a release blocker, not a completed refunds feature.

## 2026-10-15 — Stripe checkout persistence integrity

- After any Stripe PaymentIntent response, verify Stripe order metadata, exact amount and currency before exposing its `client_secret`.
- User-authenticated order inserts and reads are distinct from **server-owned** `stripe_payment_intent_id` associations; use service-role only after restricting by the authenticated user ID and pending order state, with explicit affected-row checks.
- Never trust `ignoreDuplicates` upserts without reading back the stored payment row and binding order ID, price and currency.
- RLS-scoped idempotency lookup must include `user_id`; ignore neither permission errors nor failed payment-state updates.
- Production validation still requires an isolated Supabase INNTIME database and test-mode Stripe credentials; a source commit alone proves no settlement correctness.

## 2026-10-15 — Atomic Stripe webhook retries

- Claim each signed Stripe event atomically with a short-lived PostgreSQL lease and random claim token; only the worker holding the current token may mark the audit row processed or failed. Do not use separate SELECT and INSERT requests to claim retried events.
- The claim RPC uses SECURITY INVOKER and explicit `service_role`-only EXECUTE grants. Do not apply migration to a different product's Supabase database.
- Older Stripe failure events must not downgrade a payment already marked `succeeded`; conditional SQL update guards against late webhook delivery.
- Run `supabase/tests/stripe_webhook_claim.sql` in an isolated, migrated Supabase test DB. A green Vite build cannot certify PostgreSQL RPC semantics.
- Conditional Cloudflare deploys must verify `INNTIME_DEPLOY_HEALTH_URL` (approved HTTPS `/api/public/health`) and check the deployed SHA before declaring a release successful; no blind DNS cutover.

## 2026-10-14 — Preserve existing code and live storefront

- Use `takatakca/cake-concierge` / `main` as code source. Do not rebuild from scratch.
- The live INNTIME storefront remains intact until target hosting, backups, payment flow and product parity are verified.
- Do not presume Cloudflare, MochaHost, Contabo or Coolify is the current production destination.

## 2026-10-14 — Money flow and safety

- Server must calculate amounts and taxes; browser values are estimates.
- Stripe signed webhook with order ID, PaymentIntent ID, exact captured amount and currency is authoritative for paid status. A PaymentIntent creation is not a payment.
- Test keys first; no live fulfillment until payment and delivery integrations are proven.
- Never reseed production merchant products from demonstration data during checkout.
- Remove unused server actions that trust client prices or can generate duplicate PaymentIntents; keep one server-authoritative checkout/payment preparation implementation.
- Refund and dispute reconciliation resolves the original payment record from Stripe's charge or PaymentIntent IDs and checks update results.
- Customer-only payment recovery reuses the original Stripe PaymentIntent (and `order:<id>` idempotency key when retrying interrupted setup) without trusting client prices or changing the order total.
- Live `sk_live_`/`rk_live_` use requires explicit `INNTIME_ENABLE_LIVE_PAYMENTS=true`, a real courier quote, and strict order association for retries; demonstration quotes cannot authorize a live charge.

## 2026-10-14 — Release engineering

- `main` is approved for non-destructive commits; force push is prohibited.
- Use existing `bun.lock` and GitHub Actions Bun build (npm dependency resolution failed on original CI).
- Allow Cloudflare deployment only when explicitly enabled and configured; a passing build does not establish DNS cutover.
- Publish a non-sensitive SHA-bearing liveness response at `/api/public/health` for comparing the deployed release to GitHub; never mislabel it a DB/payment health certification.
- `.env` is excluded from Git; previously tracked credential values must be rotated, not merely untracked.

## 2026-10-14 — Google OAuth portability and stricter CI

- Replace Lovable-specific Google login/registration with standard Supabase OAuth while preserving the existing Supabase user/account model. Google redirect URLs and provider credentials require validation in the selected tenant's Supabase Auth project; this is not an assumption that TAKATAK master identity is already integrated.
- Keep the old Lovable Vite configuration until an independent SSR adapter has been built and tested; only the obsolete OAuth adapter has been removed.
- CI generates the TanStack route tree with `bun run build` **before** `bunx tsc --noEmit`, and runs all Bun security tests. Strict build/typecheck/test gate succeeded at run 38623051514.

## Architectural boundaries

- INNTIME retains its own customer-facing interface and brand.
- If GROUPE TAKATAK shared identity is connected later, use strict per-tenant access, product entitlements and server-side validation; do not merge unrelated product dashboards.
- The public shop currently advertises service terms distinct from the repository app. Treat those as unresolved business parity requirements, not approved replacements.
- Authorization for vendor order changes and paid courier dispatch is stronger than customer-order visibility: server actions check bakery ownership or verified platform admin role before all mutation side effects; other merchants/customers cannot act merely because a record was readable.
