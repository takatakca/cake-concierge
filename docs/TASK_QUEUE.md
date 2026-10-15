# INNTIME.CA — Task queue (priority order)

Update this list after every significant change. Mark a task complete only with an artifact/commit or evidence.

| Priority | State | Task | Acceptance evidence |
| --- | --- | --- | --- |
| P0 | Atomic lease implemented; migration/CI not verified | Harden Stripe signed webhooks and payment processing | Added server-only atomic PostgreSQL claim + stale-token guards, SQL regression script; DB test needs isolated Supabase instance and GitHub-hosted runner is currently failing before steps |
| P0 | Blocked: access | Identify approved production host and old site deploy/DNS destination | Host, runtime, DNS records and backup confirmed; no credentials in Git |
| P0 | Blocked: runtime | Configure Supabase URL, public key, service-role credentials and migration state | Auth/RLS/tenant audit and query check against intended environment |
| P0 | Blocked: runtime | Configure Stripe test-mode keys/webhook secret and test paid/failed/retried/refunded checkout | Test transaction proof, webhook delivery trace, correct order state |
| P0 | Unstarted | Implement/confirm INNTIME fulfillment workflow parity | Agreed 1-hour/scheduled/overnight/Quebec scope, payment method, minimum order and promo rules |
| P1 | Unstarted | Reconcile existing live products, prices, categories and orders | Authorized export, mapping, dry-run import, checksums, rollback |
| P1 | Unstarted | Configure receipts, customer and vendor notifications (email/SMS) | Successful event-based deliveries, retries and delivery logs |
| P1 | Unstarted | Verify Uber Direct dispatch and tracking with real test courier | Correct quote, dispatch, webhook, status, failure/refund cases |
| P1 | Implemented; E2E pending | Customer-facing payment recovery and order confirmation UX | Authenticated existing-order retry using same idempotent Stripe intent, 10-second order polling; Stripe test card and webhook test still required |
| P1 | In progress | Test tenant scoping and optional central TAKATAK Auth/entitlements integration | Bakery-owner/admin guards for vendor actions and dispatch tested (19-test suite, CI 38623758960); full RLS/tenant tests and master TAKATAK identity remain outstanding |
| P1 | In progress | Remove remaining Lovable-specific OAuth/runtime coupling safely | Login/signup now use native Supabase Google OAuth; Google provider callback setup and remaining Lovable Vite/storage dependencies not yet verified |
| P2 | Unstarted | Accessibility, mobile, performance and full E2E browser regression | Release checklist and test results |
| P0 | Blocked: production prerequisites | Deploy on approved adapter and verify live domain | Added `/api/public/health` with SHA; still requires HTTPS/host/DNS identification, rollback and actual order test |

**Independent next work:** finish webhook suite and safety regressions without modifying production DNS or accounts. Avoid shipping placeholder values as real business information.
