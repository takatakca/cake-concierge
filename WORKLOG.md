# Work log

Newest first, one line per piece of work. Rule: `AGENTS.md` › Work log rule.
Format: `YYYY-MM-DD | agent | branch → PR | status | what | next step`

- 2026-12-21 | ChatGPT | fix/woocommerce-csv-plain-js → PR #7 | done locally, exact-head CI pending | reject malformed characters after CSV closing quote; Node adapter 7/7 vs old 6/7 | wait for Actions green, domain approval and manual release

- 2026-12-21 | Claude (Haiku 5.5) | fix/woocommerce-csv-plain-js → PR open | active→done pending CI | scripts/woocommerce-csv.mjs contained TypeScript syntax (export type, annotations, non-null !) so bun test failed in Build application | merge when CI green

- 2026-12-06 | ChatGPT GPT-6 | main | done (build verified; latest CI/DB pending) | Cross-check Drive master vs GitHub domain ownership, add docs/DOMAIN_CONFLICT.md; harden deploy parity audit to scan all public routes, require manual exact Matt-approved SHA | last source e1c71c8d8b930a3bfe682b20b8f63851da1c1e27; build job for 5fb42f64 succeeded, DB job in progress; no purchases, outbound messages, DNS or deployment; resolve issue #5 with Matt before production

- 2026-12-06 | ChatGPT GPT-6 | main | done (code pushed; CI pending) | LIVE-only fulfillment: no synthetic Uber quotes/dispatch or demo seeding in production; concierge now reads real active Supabase products, returns zero fake suggestions, and release deploy needs explicit Matt-approved exact SHA/domain decision + parity guard | commits e5bbd758, c243544b, 779065e4, 7634590b, 5fb42f64; no provider side effects; latest CI to verify; domain conflict and public cutover blocked in docs/DOMAIN_CONFLICT.md

- 2026-12-05 | Taktak (Codex) | codex/inntime-db-acceptance-20261205 → PR #4 | production blocked on target and database (#5) | transactional checkout, tenant checks, built Worker and guest WooCommerce cart verified as detailed in handoff and PR CI | verify final main CI; resume live release with hosting, Supabase access and restore point

- 2026-12-05 | Taktak business (Codex) @ Work | codex/inntime-pr-build-checks-20261205 → PR #3 | PR #3; local and source CI verified | Enable PR build checks, isolate concurrency by ref and restrict Cloudflare deployment to configured main push/manual events; locked install,33tests,build,typecheck pass; CI 47489624967 green with a real build artifact and deploy skipped; workflow source 4021d00c62ee39e5bf90f37f3e5c93fce6833837 | confirm exact PR/main CI and coordinate merge; production DB/providers/host/commerce acceptance remain separate

- 2026-10-16 | ChatGPT GPT-6 | main | done (code pushed; no CI runner) | Reserve Uber Direct delivery row before external courier creation to prevent duplicate paid dispatches; require manual reconciliation for ambiguous API failures; reject blind real-courier retries | latest delivery code e2171c15cd696129547b2817c110d5872ea0c219; verify CI, test isolated Uber sandbox/portal before enabling ENABLE_UBER_DIRECT

- 2026-10-16 | ChatGPT GPT-6 | main | done (source pushed; CI/E2E blocked) | Admin-only full Stripe refund function with test-first/live activation gate, deterministic idempotency, audited persistence, admin UI, webhook reconciliation, four Bun policy tests and courier-prevention guard | source through 4d8883f1f679db6a8afe9edab9dd38e300a6b957; restore GitHub runner, validate DB and Stripe test refund, then verify release; DO NOT enable live refunds before E2E

- 2026-10-16 | ChatGPT GPT-6 | main | done (pushed; CI blocked before runner) | Forbid fake manual status for live Uber courier; restore RLS-verified bakery staff operator membership; CAS order state changes; block cancellations of paid orders without refund; vendor UI hides unsafe controls; add regression tests | code through fcf730671690455bd434327bc80048a69a658ac2; current Actions 38852951996 has runner_id=0/zero steps; next: restore runner and test then implement authorized refund flow on INNTIME test Stripe/Supabase

- 2026-10-15 | ChatGPT GPT-6 | main | done (code pushed; CI and integration unverified) | Stripe PaymentIntent amount/metadata checks, service-role order linkage, payment-row verification on checkout/recovery, customer-scoped idempotency and 4 new Bun regression tests | code f419d61470a2474f8f6bea2a3623d84f3d62763f; restore Actions runner, run tests/build/typecheck; exercise real Stripe test and Supabase RLS

- 2026-10-15 | ChatGPT GPT-6 | main | done (pushed; verification blocked) | Atomic Stripe webhook leasing via service-role-only SQL RPC, stale-claim guards, safe late-failure handling, rollback-only SQL regression, conditional release SHA health check | last verified CI was 38624173521 before these changes; post-change Actions fail before runner start with no job steps/logs; apply DB migration and test only on isolated INNTIME project, then restore GitHub CI

- 2026-10-14 | ChatGPT GPT-6 | main | done (CI green; RLS integration pending) | Close authorization gap: require bakery ownership or admin before vendor order updates, vendor order listing and courier dispatch; add regression tests | code SHA bc1fc3b49953ce1387bedd34a5fe37ff13c718bc; Actions 38623758960 passed 19 tests, build and strict TypeScript; real Supabase RLS tenant checks remain

- 2026-10-14 | ChatGPT GPT-6 | main | done (code and CI; integrations blocked) | Customer-owned Stripe payment retry, protected live-charge activation, 15 security/OAuth tests, direct Supabase Google OAuth without Lovable broker, strict TypeScript CI | latest code SHA 42f1014dabef39aca393058e544832a4f81ed6cb and Actions 38623051514 green; next: connect authorized Supabase/Stripe/host, E2E checkout and OAuth, then safe deployment

- 2026-10-14 | ChatGPT GPT-6 | main | done (source; newest CI pending) | Auto-refresh authenticated order payment and delivery timeline every 10s with visibility/terminal guards | confirm GitHub Actions run for commit 4fc38dfa; real payment validation still blocked by secrets

- 2026-10-14 | ChatGPT GPT-6 | main | done (code; latest CI pending) | Stripe amount/ownership/replay checks, retries and refund reconciliation; remove unused insecure order/payment functions; atomic quote claim; SHA health endpoint; create five continuity docs | next agent: verify latest CI, then test with authorized isolated Stripe/Supabase setup
- 2026-10-14 | ChatGPT GPT-6 | main | blocked: credentials/host | Verify INNTIME live deployment, data migration, Stripe/Uber/notification integration | only production owner/target configuration can unblock; do not alter current public shop

- 2026-10-14 | ChatGPT GPT-6 | main | blocked: target + secrets | Production hostname cutover to GitHub application | identify actual server/DNS, backup old store, supply runtime Supabase/Stripe/Uber credentials, validate signed webhooks and enable a compatible deploy adapter
- 2026-10-14 | ChatGPT GPT-6 | main | done | INNTIME identity/SEO, secure unpaid checkout + Stripe Payment Element, quote integrity, protected demo catalog, remove tracked .env, build CI with Bun, production handover docs | CI compiles; remaining: live payment/end-to-end QA, merchant catalog sync, notifications and hosting confirmation

- 2026-10-08 | claude (owner setup) | default branch | done | Added the work log rule, this log and the stop reminder | every agent follows AGENTS.md › Work log rule
