## 20 décembre 2026 — formats de recherche · Codex · #6

Vérifier la CI du commit de correction de recherche et les libellés de tailles d’un export WooCommerce approuvé avant recette.

## 20 décembre 2026 — exemple de stock corrigé

La priorité P0 reste de confirmer le catalogue WooCommerce d’origine, une boulangerie active et une base de recette autorisée. Vérifier les exports mixtes avec le correctif de priorité du stock et la CI du SHA exact avant de préparer un import.

## Priority checkpoint — 2026-12-14 08:54 EST

| Priority | Current state | Required next action / acceptance |
| --- | --- | --- |
| P0 | GitHub Actions runner assignment unresolved | Run 49302050083 Build/DB both fail with ubuntu-latest, runner_id=0, blank runner/group, steps=[]; deploy skipped. Runs 49301607503, 49301070109, 49300599683, 49294057828 same pre-step pattern. Status page Actions operational; internal per-job root cause inaccessible. |
| P1 | Product/bakery detail pages hardened | a0f3edb9: fail-closed stock visibility, correct schema.org availability, product page keyed remount. 18/18 helper assertions. |
| P1 | Contact/partner forms now fail closed | 7cc02545 disables contact and bakery-partnership forms until receiving backend exists; no false success alert; 13/13 static boundary checks. No message sent. |
| P1 | Remaining static public routes | Continue route-by-route audit for unsupported promises and mock/static catalogue dependencies. Do not submit checkout, contact, partner, quote or order forms; do not alter catalogue-owned data. |
| P0 | Authentic source catalogue absent | Obtain full WooCommerce products CSV + existing active bakery UUID. Drive search found no authentic export. |
| P0 | Production infrastructure/rollback unverified | Authorized DB/host/runtime, restorable backup, restore rehearsal and rollback target. |
| P0 | Commercial parity/owner approval missing | Reconcile real product/variant/price/tax/stock/delivery/payment data; exact-SHA Matt approval and protected production environment. |
| P0 | Public LIVE proof absent | Health endpoint and target subpath have no retrievable response/SHA; after authorized release verify HTTPS SHA and approved real commerce flows. |

No purchase, payment, email, external message, order, courier dispatch, production DB operation, DNS/secret change, merge, deploy, reset or logout.

---

## Priority checkpoint — 2026-12-14 08:46 EST

| Priority | Current state | Required next action / acceptance |
| --- | --- | --- |
| P0 | GitHub Actions jobs still fail before runner assignment | Runs 49294057828 and 49300599683 Build/DB jobs: ubuntu-latest, runner_id=0, blank runner/group, steps=[], logs 404 BlobNotFound; deploy skipped. Official status shows Actions operational/no Dec 14 incident. Internal runner cause inaccessible; no runner admin tool. |
| P1 | Product and bakery detail routes hardened | Commit a0f3edb9 filters public variants fail-closed on stock; structured-data availability dynamic; product route keyed remount resets selections. Shared bakery route uses same loader. Exact helper harness 18/18; hosted CI remains unverified. |
| P1 | Remaining public informational routes | Continue route-by-route static-data and dynamic-data audit; do not alter transactional checkout/cart/order, contact/partner submissions, or catalogue-owned dynamic data. |
| P0 | Authentic source catalogue absent | Obtain full WooCommerce products CSV and existing active bakery UUID. Drive search found no authentic export; do not use synthetic fixtures or Pizza Inntime data. |
| P0 | Production infrastructure/rollback unverified | Identify authorized host/runtime and PostgreSQL project; independent restorable backup, restore rehearsal and rollback target. |
| P0 | Commercial parity and owner release authorization missing | Reconcile real products/variants/options, prices/taxes/stock, delivery zones/rates/hours and payment policy; exact-SHA Matt approval and protected production environment. |
| P0 | Public LIVE proof absent | /api/public/health and Cake Concierge target subpath have no retrievable response/SHA. After authorized release, verify HTTPS SHA and approved Stripe/Uber/SMTP/customer/merchant flows. |

No purchase, payment, email, external message, order, courier dispatch, production DB operation, DNS/secret change, merge, deploy, reset or logout.

---

## Priority checkpoint — 2026-12-14 08:10 EST

| Priority | Current state | Required next action / acceptance |
| --- | --- | --- |
| P0 | GitHub Actions runner assignment unresolved | Run 49280381733 Build/DB jobs completed FAILURE in ~2s with ubuntu-latest, runner_id=0, empty runner/group, steps=[]; logs_url null and logs 404 BlobNotFound. Current exact-code run 49293726273 PENDING with zero jobs at last check. GitHub Status reports Actions operational today. No runner inventory/admin tool is available; underlying per-job runner assignment cause remains unknown. |
| P1 | Importer inventory safety hardened | Strict stock enums/flags/backorders; missing/unknown stock fails closed; variable parent/child inheritance and parent-managed/unmanaged semantics covered; managed stock without quantity inactive. Exact fetched-source mock harness 46/46; hosted Bun/PostgreSQL CI still pending. |
| P0 | Authentic source catalogue absent | Obtain complete WooCommerce products CSV and existing active bakery UUID. Drive searches found no authentic export; never substitute synthetic fixture or Pizza Inntime data. |
| P0 | Production infrastructure/rollback unverified | Identify authorized host/runtime and PostgreSQL project; independently restorable WooCommerce backup, restore rehearsal and rollback target. |
| P0 | Commercial parity and owner release approval missing | Reconcile real products/variants/options, prices/taxes/stock, delivery zones/rates/hours and payment policy; exact-SHA Matt approval and protected production environment. |
| P0 | Public LIVE proof absent | /api/public/health no retrievable response/SHA; takatak.ca/cake-concierge/ not retrievable. After authorized release, verify HTTPS SHA and approved Stripe/Uber/SMTP/customer/merchant flows. |

No purchase, payment, email, external message, order, courier dispatch, production DB operation, DNS/secret change, merge, deploy, reset or logout.

---

## Priority checkpoint — 2026-12-14 08:03 EST

| Priority | Current state | Required next action / acceptance |
| --- | --- | --- |
| P0 | GitHub-hosted Actions jobs fail before runner assignment | Run 49280381733: Build 151621356460 and DB 151621357241 both ubuntu-latest, runner_id=0, blank runner/group, steps=[], failed in ~2s; job logs_url null, logs 404 BlobNotFound. Current exact-head run 49292478934 pending, no jobs yet. Poll exact run; if repeat, escalate as GitHub-hosted runner allocation/service issue. No runner-admin tool is available in this session. |
| P1 | WooCommerce importer stock safety improved | Strict stock status, manage-stock boolean and backorder validation; unknown/missing state fails closed; variable parent/child stock inheritance covered by tests. 35 exact-source mocked assertions pass; hosted Bun/PostgreSQL CI still pending. |
| P0 | Authentic source catalogue missing | Locate authentic full WooCommerce products export and confirm existing active bakery UUID. Drive search yielded no CSV; do not use Pizza Inntime or synthetic fixture as source data. |
| P0 | Production infrastructure and rollback unverified | Identify authorized host/runtime and PostgreSQL project; independent WooCommerce backup, restore rehearsal and rollback target required. No production credentials or database operation. |
| P0 | Commercial parity and owner release authorization missing | Reconcile real products/variants/options, prices/taxes/stock, delivery zones/rates/hours and payment policy. Require Matt's exact-SHA release approval and protected production environment. |
| P0 | Public LIVE proof absent | /api/public/health has no retrievable response/SHA; takatak.ca/cake-concierge/ is not retrievable. After authorized release, verify public HTTPS SHA and approved Stripe/Uber/SMTP/customer/merchant flows. |

No purchase, payment, email, external message, order, courier dispatch, production DB operation, DNS/secret change, merge, deploy, reset or logout.

---

## Priority checkpoint — 2026-12-13 18:18 EST\n\n| Priority | Current state | Acceptance / next step |\n| --- | --- | --- |\n| P0 | GitHub Actions runner failure persists | Workflow 49178040406 on source `49041017fac9278b25e44e51550051e0a8fadfdd` is FAILURE; preceding runs 49177280109/49177508249 failed before steps with runner_id=0 and deploy skipped. Restore runner availability, then run full build/tests on this exact source SHA. Do not infer CI success from earlier older-source run 48859650551. |\n| P1 | Public informational EN/ES localization extended | 353 unique translation keys, no duplicate/missing direct keys on the changed pages, 10 translation test blocks. Coverage: home/catalogue, tracking copy, FAQ, how-it-works, zones, about, bakeries, guides and all four guide articles. Full CI remains pending. |\n| P1 | More public routes remain | Review the product and bakery detail pages and remaining static public pages when the source and route behaviour are inspected. Do not alter catalogue-owned dynamic data. Transactional checkout/cart/order actions and all contact/partner submissions remain out of scope; do not submit. |\n| P0 | Live release gates remain closed | Authentic WooCommerce CSV + active bakery UUID; authorized production DB/hosting; verified backup/restore/rollback; real catalogue/pricing/tax/inventory/delivery/payment parity; owner-approved exact SHA and protected deploy; public health SHA after authorized release. |\n| P0 | Requested Miel repository unavailable | Exact `mwb-resto/miel-aissa` remains 404 for connected `takatakca`; restore access before resuming that project's code. `takatakca/MIELAISSA.CA` is a separate repository. |\n| P0 | Google Drive disabled by administrator | Restore `google-drive` connector in admin settings before reading/writing Drive project notes. GitHub notes remain accessible. |\n\nNo email, external message, purchase, paid test, payment, order, courier, production DB operation, DNS/secret change, signature, merge, deployment or reset was performed.\n\n---\n\n## Current priority checkpoint — 2026-12-13 18:13 EST\n\n| Priority | State | Next acceptance step |\n| --- | --- | --- |\n| P0 | **Current exact-head CI cannot obtain a runner** | Restore GitHub Actions runner availability. Exact run 49177280109 on `5d21b8a16dc8a4d4dd9a14065af0c8ac9c4a23c1`: Build and Database have `runner_id=0`, zero steps, and no logs; Cloudflare deploy skipped. Earlier green run 48859650551 covers only SHA 5bb92f0e839a7743b7d260b138898a920f391312. |\n| P1 | **Homepage and catalogue discovery localization committed; CI pending** | EN/ES copy covers home hero/search/need shortcuts, tracking, guide cards, category rail, custom-cake and baker CTA, trust strip, bakery empty state, footer and catalogue controls. Dictionary 270 unique; static key audit clean; 8 translation test blocks. Run full tests/build once runner returns; continue remaining French UI routes (FAQ, services, merchant/account/checkout and legal/help) without translating dynamic catalogue data. |\n| P1 | **PR remains safe and unmerged** | Keep PR #6 open/draft. Do not deploy or merge. Preserve issue #5 and release gates. |\n| P0 LIVE | **Owner inputs/access absent** | Authentic WooCommerce CSV + active bakery UUID; authorized target DB/host/runtime; restorable backup/restore/rollback; real catalogue and commerce parity; exact-SHA owner authorization and protected release approval. |\n| P0 target Miel | **Requested repo remains 404** | Restore access to exact `mwb-resto/miel-aissa` and PR #1 before touching Miel code. `takatakca/MIELAISSA.CA` is a distinct repository. |\n| P0 notes | **Google Drive admin-disabled** | Administrator must restore Drive integration; until then, maintain notes only in accessible GitHub files. |\n\nNo email, external message, purchase, paid test, payment, order, courier, production DB, DNS, secret, signature, merge, deploy or reset was performed.\n\n---\n\n## Contrôle CI — 2026-12-13 11:14 EST

- Run exact source [48859650551](https://github.com/takatakca/cake-concierge/actions/runs/48859650551) pour `5bb92f0e839a7743b7d260b138898a920f391312` : `completed / success`.
- Build job `150248341141` : SUCCESS. Bun tests **54 pass / 0 fail**, LIVE catalogue source audit, Vite/Nitro build, TypeScript, built Worker/customer pages, mobile checks 320px et 390px et artefact upload tous réussis. Le log contient deux refus curl initiaux sur 127.0.0.1:8787, suivis du message `Built Worker verified: release SHA, catalogue, empty cart, services and pricing.` et des deux validations mobiles réussies.
- Database job `150248340454` : SUCCESS. Migrations Supabase jetables, webhook leases, visibilité des commandes, checkout atomique, isolation tenant et tests importeur sur PostgreSQL jetable réussis. Aucun import de catalogue réel ni écriture de production.
- Déploiement Cloudflare `150250643758` : SKIPPED. Aucun déploiement, aucune migration de production, aucune preuve LIVE.
- Artefact `inntime-build` : ID `16562033374`, 1 619 803 octets, SHA-256 `e259c2373032aa795a4b1cb9f4598ecbde8af1b807bc920c04f26a0c89bef269`.
- La PR #6 reste OPEN / DRAFT / non fusionnée / mergeable (métadonnées GitHub vérifiées). SHA applicatif testé : `5bb92f0e839a7743b7d260b138898a920f391312`. Les mises à jour de continuité postérieures à ce SHA ne concernent que `WORKLOG.md`, `docs/AGENT_HANDOFF.md`, `docs/DEPLOYMENT.md`, `docs/PROJECT_STATUS.md` et `docs/TASK_QUEUE.md`; aucune modification applicative postérieure au code testé n'a été observée. Le HEAD documentaire exact est volontairement laissé aux métadonnées PR en direct afin que les mises à jour des notes ne rendent pas ce champ obsolète.

**Toujours non-LIVE :** export WooCommerce authentique + UUID de boulangerie active absents; DB/host/runtime de production et backup/restauration/rollback non vérifiés; rapprochement catalogue/prix/taxes/livraison/politique de paiement manquant; approbation exacte de release, acceptation Stripe/Uber/SMTP et preuve SHA publique absentes. Garder la PR en brouillon et l'issue #5 ouverte.

---

## 2026-12-11 — Current source-head verification gate

| Priority | State | Required work / acceptance |
| --- | --- | --- |
| P0 | **Latest translation source awaiting CI** | Branch source/test head `5bb92f0e839a7743b7d260b138898a920f391312` adds FR/EN/ES Cart and disabled-Devis copy, accessible cart quantity controls and one translation regression test. Run [48859650551](https://github.com/takatakca/cake-concierge/actions/runs/48859650551) was pending with no jobs at readback; static translation check found 154 unique keys, no duplicates and 41/41 Cart/Devis calls mapped. Run 48674239289 is green only on prior source `0d284360...`; do not transfer that green status to the newer code. |
| P1 | **Implemented in this continuation** | Shared translation dictionary now covers Cart and disabled custom-quote labels/feedback in EN/ES; cart remove/decrement/increment buttons have localized accessible names. Devis remains disabled and sends nothing. |

## 2026-12-11 — Final exact-head verification and owner-gated LIVE queue

| Priority | State | Required work / acceptance |
| --- | --- | --- |
| P0 | **Exact PR-head CI complete** | [Run 48674239289](https://github.com/takatakca/cake-concierge/actions/runs/48674239289) on `0d284360f45f67be350d348c0b1df8b7444c15fc`: 53 tests, build, TypeScript, no preview imports in public routes/components, Worker/customer-page and 320/390px mobile checks, disposable Postgres migration/tenant/checkout/importer tests and artifact upload all SUCCESS. Deploy job SKIPPED. PR #6 remains draft/unmerged. |
| P0 | **Owner data missing** | Supply authentic WordPress/WooCommerce Products export (all columns/types/variations/categories) and the UUID of an existing active bakery. Targeted Gmail search found no matching CSV or UUID. Do not invent catalogue or bakery rows. |
| P0 | **Production DB/host access missing** | Identify and authorize the INNTIME production database/project and actual host/runtime. Code currently uses Supabase/PostgreSQL and Cloudflare Worker build; confirm approved production architecture and service access. Do not substitute another TAKATAK project's database. |
| P0 | **Backup/rollback evidence missing** | Locate the current WooCommerce host, create an independent restorable backup of files/database/media/orders/customer records, perform a restore rehearsal and document rollback before touching the existing shop. |
| P0 | **Business/catalogue parity not verified** | Reconcile real products, SKUs/variants/options, inventory, active bakeries, price/tax, delivery zones/fees/availability, minimum order, payment-after-checkout vs online prepayment, one-hour/late-hours/Québec-wide claims and promotions. Live claims are not approval to copy them into the new app. |
| P0 | **Release authority / public fingerprint missing** | A PR CI pass is not a release. Require Matt's explicit approval for the exact release SHA, approved destination and protected production environment; then verify public HTTPS `/api/public/health` matches the released SHA. No workflow_dispatch, DNS or deployment by this session. |
| P0 | **Production operational acceptance incomplete** | Stripe LIVE signed payment/retry/refund, Uber Direct quote/dispatch/reconciliation, SMTP receipts and real merchant acceptance are not verified. This session's no-purchase/no-payment/no-real-order/no-email instruction forbids running commercial E2E; arrange a separately authorized acceptance plan. |
| P1 | **Language implementation partial** | FR/EN/ES selector, browser fallback, persistence and Spanish mobile persistence exist and pass CI. Translation map currently has 122 explicit labels; missing labels fall back to French. Complete and QA the remaining page/form/error translations. |
| P1 | **Mobile help base done; support acceptance partial** | AssistanceMenu/help bubble is mounted globally and its button geometry/no-overlap passes at 320px and 390px. Verify the actual production knowledge/AI endpoint and support handoff only with approved provider configuration. |
| P1 | **Privacy/Loi 25 partial** | Privacy page presents data use, rights and optional-storage opt-in/withdrawal in FR/EN/ES. `VITE_INNTIME_PRIVACY_EMAIL` still needs an owner-approved value; the page otherwise says contact address is pending. Complete legal review, cookie/category inventory, retention, processor list and operational rights workflow before claiming compliance. |
| P1 | **Promo popup not implemented** | No registration discount popup exists in the reviewed branch. Requires owner-approved discount amount, eligibility, dates and terms; do not infer values from cached legacy-site copy. |
| P1 | **Custom quote/notifications disabled** | `/devis` form intentionally prevents submission and explicitly states no request was sent; action button is disabled. SMTP/transactional mail and merchant receipt channel need owner-approved setup before sending. |
| P1 | **Other product scope incomplete** | Delivery time-slot booking, corporate/repeat-order workflow and gift cards have no verified end-to-end implementation/data. Define requirements and real business rules first. |

**CI evidence:** Run 48674239289; Build job 149610788390 and Database job 149610787932 SUCCESS; deploy job 149612830102 SKIPPED. Artifact `inntime-build` ID 16467669610 (1,617,621 bytes, SHA-256 `db13cd5c5bd69cf766bd6e664d246ed1097d4eb734a9c8dbfb26568dd08aa830`). The importer test used only three synthetic CSV rows in disposable PostgreSQL; no live rows were written.

**Drive note:** Google Drive connector was disabled by the workspace administrator in this session and the browser context was unavailable; no Drive content was changed. Keep this explicit rather than claiming synchronization.

**Live:** Last positively observed in the prior read-only check (2026-12-10), the public site was the legacy WooCommerce store. The 2026-12-11 web-fetch/DNS attempt could not retrieve the hostname from this runtime, so current public health/SHA remains unverified. Keep issue #5 open.

No email, payment, purchase, refund, order, courier, SMTP/SMS, production migration, DNS, deployment, secret edit, deletion, logout or reset was performed.



## 2026-12-10 — Exact code CI passed; release blockers remain

| Priority | State | Work / acceptance |
| --- | --- | --- |
| P0 | **Code-fix CI passed** | Run [48673485153](https://github.com/takatakca/cake-concierge/actions/runs/48673485153) on `dc7f0675...`: Build application and isolated PostgreSQL jobs succeeded; built Worker, mobile checks at 320/390px and artifact upload succeeded; deploy skipped. Verify newest docs-only-head run [48673938862](https://github.com/takatakca/cake-concierge/actions/runs/48673938862) on `8f24e130...` once it starts/completes. |
| P0 | Blocked: owner data | Obtain authentic WordPress/WooCommerce Products export and confirm the existing active bakery UUID; only then inspect importer dry-run output. No inferred catalogue or bakery records. |
| P0 | Blocked: production host/data | Identify authorized Supabase/PostgreSQL project, Coolify/Cloudflare runtime target, current store host, verified offsite backup and tested rollback. Do not borrow another TAKATAK database. |
| P0 | Partially implemented; not LIVE-certified | Complete catalogue, variants/options, branch, price, stock and delivery-rule parity using approved source data; keep preview records non-production. |
| P0 | Manual owner release gate | Publish only after explicit per-release approval for exact SHA, approved target, backup/restore and protected-environment review; verify public HTTPS release fingerprint. No DNS change or workflow_dispatch by this agent. |
| P0 | Not LIVE-accepted | No real order/payment/courier test under this instruction: external operations and real orders are prohibited. Product owner must arrange any future acceptance separately. |
| P1 | Outstanding product scope | SMTP notifications, true custom-cake quote workflow, time slots, corporate/repeat orders, gift cards, FR/EN/ES selector, approved discount rules, mobile help and Loi 25 consent/rights UX. |

**CI failure diagnosis and repair:** run 48665227783 failed only at Chromium profile cleanup (ENOTEMPTY) after Worker and mobile assertions succeeded. Added bounded recursive cleanup retry in `scripts/verify-mobile-storefront.mjs`; code run 48673485153 is green. Documentation updates added current run references, live observations and the competitor review. Exact-head docs run still requires verification.

**LIVE observation:** homepage remains WooCommerce; no new-app deployment or public SHA fingerprint confirmed. Keep issue #5 open. Domain intention (Cake Concierge for inntime.ca) does not grant cutover authority.

No CSV import, production SQL migration, deploy, order, charge/refund, courier booking, SMTP/SMS, DNS or credential operation was performed.

## 2026-12-10 — Exact-head CI and LIVE blockers

| Priority | State | Work / acceptance |
| --- | --- | --- |
| P0 | **Fix committed; exact-head CI in progress** | `scripts/verify-mobile-storefront.mjs` now retries transient Chromium cache cleanup failures. Verify run [48673485153](https://github.com/takatakca/cake-concierge/actions/runs/48673485153) on SHA `dc7f0675...`; require Build application and Database jobs to succeed. |
| P0 | Blocked: owner data | Obtain the authentic WordPress/WooCommerce Products export and confirm the existing active bakery UUID; only then inspect importer dry-run output. No inferred catalogue or bakery records. |
| P0 | Blocked: production host/data | Identify the authorized Supabase/PostgreSQL project, Coolify/Cloudflare runtime target, current store host, verified offsite backup and tested rollback. Do not borrow another TAKATAK database. |
| P0 | Partially implemented; not LIVE-certified | Complete catalogue, variants/options, branch, price, stock and delivery-rule parity using approved source data; keep all preview records clearly non-production. |
| P0 | Manual owner release gate | Publish only after Matt's explicit per-release approval for the exact SHA, approved target, backup/restore and required protected-environment review; verify public HTTPS release fingerprint. No DNS change or workflow_dispatch by this agent. |
| P0 | Not LIVE-accepted | No real order/payment/courier test under this instruction: external operations and real orders are prohibited. Product owners must arrange any future acceptance separately. |
| P1 | Outstanding product scope | SMTP notifications, true custom-cake quote workflow, time slots, corporate/repeat orders, gift cards, FR/EN/ES selector, discount rules from approved notes, mobile help and Loi 25 consent/rights UX. |

**2026-12-10 CI repair:** run 48665227783 passed tests/build/typecheck and isolated database checks; Worker smoke and mobile assertions passed but cleanup raised `ENOTEMPTY`. Retry fix committed as `dc7f0675...`; run 48673485153 pending at last read. Previous green run 47995218585 is for an older SHA only.

**LIVE observation:** homepage still WooCommerce; no new app deployment or SHA fingerprint confirmed. Keep issue #5 open. Domain choice (Cake Concierge intended for inntime.ca) does not grant cutover authority.

No CSV import, production SQL migration, deploy, order, charge/refund, courier booking, SMTP/SMS, DNS or credential operation was performed.

## 2026-12-08 — Current continuation queue (PR #6 draft)

| Priority | State | Work / acceptance |
| --- | --- | --- |
| P0 | Code on PR #6; exact-head CI pending | Verify build, Bun tests (including new CSV importer tests), TypeScript, built Worker and ephemeral PostgreSQL migration/RLS checks on head `23f0fe3...`; fix failures before marking ready |
| P0 | Implemented in branch; not yet production verified | PostgreSQL read model for homepage, /cakes, product detail, bakeries, search, recommendations, quick view, favorites, reorder and admin images; ensure all public route/component imports of `@/data/mock` are removed and LIVE parity audit passes |
| P0 | Prepared; source data missing | Run WooCommerce importer only after authentic CSV and active bakery UUID are supplied; review dry-run SQL first; importer never creates bakeries or guesses data |
| P0 | Owner/runtime blocked | Connect authorized production PostgreSQL target, confirm Coolify host/runtime and restore point; no other TAKATAK project database may be substituted |
| P0 | Owner decision / release gate | Issue #5: domain decision recorded in Drive as Cake Concierge intended for inntime.ca, but public cutover still requires Matt's explicit authorization, host backup and rollback |
| P1 | Not implemented | SMTP-only notifications and merchant/customer operational receipts; no external sends without Matt's item-specific approval |
| P1 | Not implemented / requires source data | Genuine add-on options, custom-cake request workflow, delivery time slots, corporate/repeat orders and gift cards; do not invent catalog values |
| P1 | Not implemented | FR/EN/ES visible selector with browser default and persisted preference; essential UI translations only |
| P1 | Not implemented | Trilingual registration discount popup; use only discount amount confirmed in project notes |
| P1 | Not implemented | Discreet help bubble, tested on mobile without covering actions |
| P1 | Not implemented | Loi 25: FR/EN privacy policy, Pierre Lévesque as responsible person, real cookie consent and functioning rights requests |
| P0 | Owner/provider acceptance blocked | Stripe live signed payment/retry/refund, Uber live quote/dispatch/reconciliation and notifications; preserve existing Stripe keys and no billable provider operations without item-specific approval |
| P0 | Not verified LIVE | Public /services and /pricing response, public release SHA, real customer/merchant/payment/delivery acceptance |

No catalogue CSV import, production migration, deployment, payment, courier booking, DNS change or external notification was performed by this branch session.

## 2026-12-08 — WooCommerce/PostgreSQL catalog preparation

- **Done in branch** `codex/woocommerce-postgres-catalog-20261208`: additive SQL foundation and CSV import utility; no data seeded/imported. See `docs/AGENT_HANDOFF.md`.
- **Not done:** migration not applied; importer/CI not executed; application routes still require real-data integration; no merge or production deployment.
- **Matt input required:** WooCommerce CSV export from `inntime.ca` and existing active bakery UUID. Do not import Pizza Inntime data.
- Domain attribution to Cake Concierge is settled by Matt; production cutover remains separately gated by backup/restore and exact release approvals.

# INNTIME.CA — Task queue (priority order)

## 2026-12-21 — PR #7 CSV correction

- PR #7: local parser regression fixed; obtain green exact-head build and database checks before safe merge. Domain/approved manual release gates unchanged.

## 2026-12-06 — Current blocker-first LIVE release queue

| Priority | State | Required work and acceptance |
| --- | --- | --- |
| P0 | **Blocked on Matt's per-item decision** | Resolve `inntime.ca` ownership conflict between cakes/WooCommerce and Pizza Inntime `takatakca/INNTIME.CA`; document the target repository, host, restore point, business terms and explicit approval, without changing DNS |
| P0 | Code fixed; CI verification pending | LIVE-only guard: synthetic courier quotes/dispatch and demo stock blocked in production; re-run Bun suite, build, TS and isolated SQL on exact new SHA |
| P0 | Blocking any public cake-concierge cutover | Replace static preview catalog/branches/testimonials on all customer routes with authorized active tenant data, including real product variants, taxes, delivery rules, inventory and page navigation. The deploy-only parity audit will fail until fixed |
| P0 | Blocked: owner/runtime access | Identify authorized INNTIME Supabase project and public host; verify tenant RLS, Stripe and Uber real integration without executing any externally billable test or notification absent Matt's individual YES |
| P0 | Waiting for manual authorization | Enable Cloudflare only via workflow_dispatch approved SHA + owner release approval variable + explicit domain choice; enforce production environment reviewer protection and verify public HTTPS release SHA |
| P1 | Documented, no outbound operations | Confirm operational notifications, refunds, merchant fulfillment and catalog reconciliation against LIVE contracts; no SMS/email/courier transaction without Matt's item-specific authorization |

Older release notes below document historical intermediate states.


## 2026-12-05 — Active release work

Use [PR #4](https://github.com/takatakca/cake-concierge/pull/4) for application, migrations, tenant-read isolation and generated Worker verification. Use [issue #5](https://github.com/takatakca/cake-concierge/issues/5) for the destination, existing-store backup and business policy decisions, catalog reconciliation, provider tests and public order proof. PR #3 is merged.

## Current verification task — 2026-12-05

**Hosted verification:** [run 47489624967](https://github.com/takatakca/cake-concierge/actions/runs/47489624967) completed successfully at 2026-12-05 06:35 UTC on workflow source `4021d00c62ee39e5bf90f37f3e5c93fce6833837`: locked install, security tests, build, strict typecheck and artifact upload all ran successfully on a real hosted runner; Cloudflare deployment was skipped. The `inntime-build` artifact is actually present: ID `15919662819`, 3,510,256 bytes, SHA-256 `301883530a84abd03d83d29c3f65c05bf8818bdbd5e2518b9eaa27faa9c71cc1`. Verify the subsequent documentation head's checks before merge.

The fresh initial run exposed an empty-artifact warning because `.output/` is hidden. The workflow now includes hidden files only under the existing `dist/` and `.output/` build paths and treats missing output as an error. The generated local bundle contained 214 files and no dotenv files or nested dotfiles; no application source or credentials were added to the artifact scope.

- **PR #3, source `4021d00c62ee39e5bf90f37f3e5c93fce6833837`:** locked install, 33 security tests, build and strict typecheck pass locally; confirm exact hosted PR checks, coordinate merge, then verify main. PRs can never run the Cloudflare deployment job. This supersedes the historical assumption below that no current verification can run.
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
