# INNTIME.CA — Task queue (priority order)

## Current verification task — 2026-12-05

**Hosted verification:** [run 47489343343](https://github.com/takatakca/cake-concierge/actions/runs/47489343343) completed successfully at 2026-12-05 06:32 UTC on workflow source `7ab5f3e51b0a30279e22a0299b9994f042842458`: locked install, security tests, build, strict typecheck and artifact upload all ran successfully on a real hosted runner; Cloudflare deployment was skipped. Verify the subsequent documentation head's checks before merge.

- **PR #3, source `7ab5f3e51b0a30279e22a0299b9994f042842458`:** locked install, 33 security tests, build and strict typecheck pass locally; confirm exact hosted PR checks, coordinate merge, then verify main. PRs can never run the Cloudflare deployment job. This supersedes the historical assumption below that no current verification can run.
- **Still required:** validate the atomic webhook migration and tenant/RLS checks in the approved INNTIME database; exercise Stripe test payment/retry/refund and Uber sandbox dispatch/reconciliation; resolve legacy catalog/service parity, notifications and approved hosting/backup/rollback.
- **Production acceptance:** publish only to the configured approved target and verify the HTTPS health fingerprint plus the actual order flow. This repair has changed no live configuration or source on the public store.

Historical implementation queue follows; references to blocked CI describe the October evidence, not a new December runner diagnosis.

Update this list after every significant change. Mark a task complete only with an artifact/commit or evidence.

| Priority | State | Task | Acceptance evidence |
| --- | --- | --- | --- |
| P0 | Code pushed; CI/DB verification blocked | Harden Stripe signed webhooks and payment processing | Atomic claim + SQL regression script, payment association/recovery hardening; CI jobs lack runner and Supabase INNTIME target unverified |
| P0 | Blocked: access | Identify approved production host and old site deploy/DNS destination | Host, runtime, DNS records and backup confirmed; no credentials in Git |
| P0 | Blocked: runtime | Configure Supabase URL, public key, service-role credentials and migration state | Auth/RLS/tenant audit and query check against intended environment |
| P0 | Blocked: runtime | Configure Stripe test-mode keys/webhook secret and test paid/failed/retried/refunded checkout | Test transaction proof, webhook delivery trace, correct order state |
| P0 | Unstarted | Implement/confirm INNTIME fulfillment workflow parity | Agreed 1-hour/scheduled/overnight/Quebec scope, payment method, minimum order and promo rules |
| P1 | Unstarted | Reconcile existing live products, prices, categories and orders | Authorized export, mapping, dry-run import, checksums, rollback |
| P1 | Unstarted | Configure receipts, customer and vendor notifications (email/SMS) | Successful event-based deliveries, retries and delivery logs |
| P0 | Implemented in source; CI/Stripe E2E blocked | Authorized full refund for eligible paid orders | Admin-only full Stripe refund action, stable idempotency key, live-refund OFF-by-default gate, audit persistence, signed webhook order reconciliation, guarded admin UI, unit tests and courier block committed. Needs test-mode Stripe and isolated INNTIME DB verification; partial/late fulfillment refund remains manual |
| P1 | Provider idempotency safeguards coded; Uber E2E pending | Verify Uber Direct dispatch and tracking with real test courier | Delivery row now reserved before external dispatch using database unique order index, ambiguous Uber timeouts fail closed/manual reconciliation, real retries blocked. Need provider quote/fee compatibility, sandbox test, webhook signature validation and delivery events |
| P1 | Implemented with additional guards; E2E pending | Customer-facing payment recovery and order confirmation UX | Server-owned Stripe intent persistence, row/order/amount/currency checks, scoped retry and payment row assertion tests added; Stripe test-card and webhook E2E still required |
| P1 | Code updated; integration unverified | Test tenant scoping and optional central TAKATAK Auth/entitlements integration | Server now authorizes owner, admin OR RLS-verified bakery_staff for this merchant; customers/other merchants denied. Needs real tenant RLS verification and TAKATAK master identity integration |
| P1 | In progress | Remove remaining Lovable-specific OAuth/runtime coupling safely | Login/signup now use native Supabase Google OAuth; Google provider callback setup and remaining Lovable Vite/storage dependencies not yet verified |
| P2 | Unstarted | Accessibility, mobile, performance and full E2E browser regression | Release checklist and test results |
| P0 | Blocked: production prerequisites | Deploy on approved adapter and verify live domain | Added `/api/public/health` with SHA; still requires HTTPS/host/DNS identification, rollback and actual order test |

**Independent next work:** restore CI runner; verify refund/webhook and merchant-payment-state regressions, then implement operational notifications and real-provider testing without modifying production DNS or accounts. Avoid shipping placeholder values as real business information.
