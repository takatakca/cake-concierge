## 2026-12-29 — script test (issue #16) · Claude

Base `14ba0a84`. Ajout de `npm test` / `bun run test` (`bun test tests/`). Local : 88/88, build, tsc, readiness audit OK. Lint : 3394 erreurs préexistantes, identiques sans le changement. Aucun déploiement. Suite : PR #15 (oui de Matt), hôte INNTIME (#5).

## 25 décembre 2026 — PR #11

Base `f785f5a52847f26342e1c451ec4ac5266298d736`. La révision `0bef8852597ca4cc3b3ed006eb95d7c53aa928b1` a servi à résoudre les dépendances. Les fichiers de verrouillage ont été comparés aux empreintes des résolveurs. Simulation npm hors ligne réussie, versions TanStack uniques et rendu JSX inchangé hors typage. Les contrôles CI habituels restent requis. Aucun domaine, tarif, secret ni service marchand modifié par ce correctif.

## 2026-12-25 — PR #10 · Codex

Base de travail `8a74cc6867dcae5f824c65e243e4a50213b2f1d4`. Suite CSV réparée (bloc non fermé). Les colonnes vides explicites sont acceptées et les lignes tronquées refusées. 14/14 tests locaux sous Node 24 avec adaptation des assertions Bun et psql simulé, sans import marchand. Attendre la CI Bun et PostgreSQL sur cette branche. La cible inntime.ca reste à confirmer avec Matt. Aucune mise en production par cette intervention.

## 20 décembre 2026 — formats de recherche · Codex · #6

Base de travail d29055b4f30dc2119e2fea51d387bc632986705a, CI 50688989982 sans étape exécutée. Deux échecs reproduits puis sept tests réussis via Vitest avec des données synthétiques. Attendre CI de la nouvelle tête et confirmation du catalogue et du retour arrière. Aucune livraison.

## 20 décembre 2026 — filtres du catalogue public

Sur `bc6d3cff`, quatre des cinq nouveaux cas reproduisent un écart de recherche. La révision de ce relevé vérifie séparément les filtres de saveur et de catégorie et conserve l’exclusion locale dans « anniversaire sans chocolat ». Les cinq tests ciblés passent sur les sources TypeScript exactes avec des produits simulés et un adaptateur Node du runner Bun. Aucun appel de fournisseur, import de catalogue réel ni déploiement. Suivre la CI du SHA exact dans la PR #6 et conserver les conditions de recette et de publication.

## 20 décembre 2026 — recette de stock WooCommerce

Branche de PR #6, base code avant changement `b27e4ed7`. Un stock parent positif réactivait une variation explicitement indisponible dans un export mixte. Le test a échoué sur cette variation, puis les 19 tests du parseur et de l’import ont réussi avec le runner local Vitest et un substitut PostgreSQL capturant le SQL. Le catalogue authentique, la cible isolée et la parité publiable restent à confirmer.

## Fleet supervisor continuation — 2026-12-14 08:54 EST

- PR #6 remains OPEN/DRAFT/UNMERGED; main ff306270; code/test commit 7cc0254582e23c6b4e8da48cbcb2b6f5cd50a60a. No merge/deploy.
- New independent public-form safety fix: contact and bakery-partnership routes previously displayed a success alert despite having no receiving backend. Commit 7cc02545 disables all form fields and submit controls, prevents default submission, and displays an explicit “not sent / receiver not configured” notice. Added tests/public-submission-boundary.test.ts. Exact fetched source static harness passed 13/13 assertions; no Bun test run and no form submitted or external message sent.
- Latest exact-code run [49302050083](https://github.com/takatakca/cake-concierge/actions/runs/49302050083), SHA 7cc02545: Build 151696630487 and DB 151696630994 both FAILURE, ubuntu-latest, runner_id=0, blank runner/group, steps=[]; deploy 151696711353 SKIPPED. Previous docs run [49301607503](https://github.com/takatakca/cake-concierge/actions/runs/49301607503) same runner_id=0/steps=[] (DB 151695087159, Build 151695087800). Earlier 49301070109, 49300599683 and 49294057828 also pre-step failures. Official GitHub Status says Actions operational/no incident Dec14; internal per-job assignment cause inaccessible; no runner-admin tool.
- Prior product/bakery detail hardening in a0f3edb9: fail-closed stock, dynamic structured-data availability, keyed remount to reset product selections; exact helper harness 18/18. No Bun, TS build or PostgreSQL.
- Public root inntime.ca remains legacy WooCommerce; health and Cake Concierge target routes not retrievable via web reader, no HTTP status/title/SHA. Existing shop untouched.
- Next P1: continue audit of remaining static public routes. P0 gates remain: authentic full CSV + active bakery UUID; authorized DB/host; backup/restore/rollback; commercial parity; exact-SHA owner approval/protected environment; public SHA and authorized real commerce acceptance. No purchase, payment, order, email/external send, production write, DNS/secret, reset, logout, merge or deploy. NOT LIVE CERTIFIED.

---

## 2026-12-14 08:51 EST — Latest CI and route checkpoint

- Current PR #6 HEAD 2cf39143; code/test SHA a0f3edb9; main ff306270. PR remains open/draft/unmerged.
- Exact docs-head run [49301070109](https://github.com/takatakca/cake-concierge/actions/runs/49301070109), SHA 2cf39143: Build 151693208044 and DB 151693208639 both FAILURE, ubuntu-latest, runner_id=0, blank runner/group, steps=[]; started 13:47:57Z, completed 13:48:55Z/13:49:05Z. Deploy 151693983459 SKIPPED. Step API empty; logs 404 BlobNotFound.
- Exact code run [49300599683](https://github.com/takatakca/cake-concierge/actions/runs/49300599683), SHA a0f3edb9: DB 151691569814 and Build 151691570429 FAILURE, runner_id=0, steps=[]; deploy 151691664103 SKIPPED. Exact prior docs run [49294057828](https://github.com/takatakca/cake-concierge/actions/runs/49294057828) same pattern. Official [GitHub Status](https://www.githubstatus.com/) shows Actions operational/no incident Dec 14; underlying per-job runner allocation cause and runner administration unavailable.
- Detail-route work in a0f3edb9: stock helper hides inactive/outofstock/missing/unknown stock; managed instock requires positive safe integer; explicit onbackorder allowed; product JSON-LD reflects BackOrder/InStock/OutOfStock; product page remounts by product ID to reset selections; bakery route shares same hardened loader. Added tests/catalogue-availability.test.ts; exact helper harness 18/18; no Bun, TypeScript build, PostgreSQL or live DB.
- Public root inntime.ca still legacy WooCommerce ($36–$37.25 Strawberry Shortcake, pay-after-checkout). /api/public/health and takatak.ca/cake-concierge/ not retrievable; no HTTP code/title/SHA. No DNS outage inferred; live shop untouched.
- Drive handoff append accepted, but final readback throttled by Docs API 429. Previous write receipt confirms document update accepted; do not claim final readback verified.
- Next P1: audit remaining public static routes. Owner gates: authentic full CSV + active bakery UUID; authorized DB/host; backup/restore/rollback; commercial parity; exact-SHA approval/protected environment; public health SHA and authorized commerce acceptance. No email, purchase, payment, order, production write, DNS/secret change, reset, logout, merge or deploy. NOT LIVE CERTIFIED.

---

## Fleet supervisor continuation — 2026-12-14 08:46 EST

- Scope Cake Concierge only. PR #6 OPEN/DRAFT/UNMERGED; main ff30627028da0e38e1734c53cef651c955947953; code/test HEAD a0f3edb9c0d95c043a1d4bff3478efc6cec674e9. No merge, publish, deployment or production write.
- Rechecked [run 49294057828](https://github.com/takatakca/cake-concierge/actions/runs/49294057828), exact HEAD fdc6f3cbb8f38ff18fdb637a3ceae88ded6e462b. Build 151671582466 and DB 151671582686 both FAILURE, ubuntu-latest, runner_id=0, empty runner/group, steps=[]; start 13:15:42Z and finish 13:19:12Z/13:18:58Z; deploy 151673908537 SKIPPED. Step API [] and logs 404 BlobNotFound.
- New independent detail-route work: commit a0f3edb9. Shared public catalogue loader now filters variants through `isPublicStockVariantAvailable`: inactive/outofstock/missing/unknown states hidden; managed instock requires a positive safe-integer quantity; explicit onbackorder remains available. Product JSON-LD now emits BackOrder when every listed variant is on backorder, InStock for mixed/in-stock offers, OutOfStock for an empty list. Product detail page remounts by product ID so selected variant, options, message and gallery state do not leak when navigating between cake slugs. Bakery detail route shares the same hardened catalogue loader.
- Regression file `tests/catalogue-availability.test.ts` added. Exact helper source transpiled in memory and exercised: 18/18 assertions passed (11 stock cases, 3 schema availability cases, 4 source wiring/test-presence checks). No Bun executable is available in this runtime; no Bun suite, Vite/TypeScript build, PostgreSQL or live database test is claimed.
- Exact new-source [run 49300599683](https://github.com/takatakca/cake-concierge/actions/runs/49300599683): DB 151691569814 and Build 151691570429 both FAILURE, ubuntu-latest, runner_id=0, empty runner/group, steps=[]; start 13:45:32Z, finish 13:45:38Z/13:45:40Z; deploy 151691664103 SKIPPED. Steps API [], logs 404 BlobNotFound. This is pre-step runner assignment, not a test failure. Earlier [49294057828](https://github.com/takatakca/cake-concierge/actions/runs/49294057828) shows the same. Official [GitHub Status](https://www.githubstatus.com/) says Actions operational and no incident on Dec 14; no public global incident explains this repo-specific runner assignment. Connected reader cannot access runner inventory/administration; internal scheduler cause remains unknown.
- Public read-only checks: [inntime.ca](https://inntime.ca/) currently serves the legacy WooCommerce cake storefront, including $36–$37.25 Strawberry Shortcake and “pay after checkout” text. [Cake Concierge target subpath](https://takatak.ca/cake-concierge/) and [health endpoint](https://inntime.ca/api/public/health) are not retrievable by web reader; no HTTP code/title/SHA observed. This does not prove DNS failure. Existing WooCommerce store untouched.
- Re-read Drive handoff and GitHub notes. Drive search still found no authentic WooCommerce product export.
- Remaining: runner allocation/hosted CI; audit remaining static public routes; authentic full WooCommerce CSV and active bakery UUID; authorized production DB/host/runtime; independently restorable backup/restore rehearsal/rollback; actual product/variant/price/tax/stock/delivery/payment parity; exact-SHA owner approval and protected environment; after authorized release, public health SHA and approved Stripe/Uber/SMTP/customer/merchant acceptance. Keep issue #5 open and PR #6 draft.
- No purchase, payment, order, external email/message, DNS/secret change, production write, reset, logout, merge or deploy. NOT LIVE CERTIFIED.

---

## Fleet supervisor continuation — 2026-12-14 08:10 EST

- Scope Cake Concierge only. PR #6 OPEN/DRAFT/UNMERGED; main ff30627028da0e38e1734c53cef651c955947953; code/test HEAD f35f4df806be3fef31e2a9f2422f58727d19ee02. All work is on the existing draft branch; no main merge or production release.
- Importer code: 6b22f975 adds strict stock status enum (instock/outofstock/onbackorder), boolean and backorder validation, fail-closed missing/unknown stock, variable parent availability derived from active child variations, parent stock inheritance. 7fd31288 handles parent-managed stock even when child Manage stock?=0. d4b6f53 prevents a non-managed parent quantity from making a child look stock-managed. 18fe33f marks managed stock with missing quantity unavailable. Regression tests in tests/woocommerce-importer.test.ts. Exact fetched importer/parser compiled and executed with mocked URL/fs/process/psql: **46/46 assertions passed**, covering malformed numeric IDs/quantities, invalid statuses/flags/backorders, missing stock, variable parents, inherited/zero/unmanaged parent stock, missing managed quantity, valid transaction and dry-run with no SQL. This is NOT a Bun CI suite, real PostgreSQL test, or production DB run.
- Runner diagnosis: [49280381733](https://github.com/takatakca/cake-concierge/actions/runs/49280381733): raw jobs API Build 151621356460 + DB 151621357241 each completed FAILURE in ~2s, labels ubuntu-latest, runner_id=0, runner_name empty, runner_group_id=0, runner_group_name empty, steps=[]. Job logs_url null; steps endpoint []; log fetch 404 BlobNotFound. Workflow uses GitHub-hosted ubuntu-latest. GitHub Status on 2026-12-14 reports All Systems Operational and Actions operational ([status](https://www.githubstatus.com/)); no matching current public incident. Runner inventory endpoint is not allowed by the connected GitHub reader, and no runner administration action is available. Exact root cause beyond pre-step runner allocation remains unknown. This rules out a code/test failure for run 49280381733 because neither Build nor DB started any step. The internal platform reason is not exposed. Current exact-code run [49293726273](https://github.com/takatakca/cake-concierge/actions/runs/49293726273) is PENDING, jobs API total_count=0 at last read; not a pass/failure. Runs 49292478934, 49293303344, 49293319490, 49293410570, 49293536794, 49293588737 and 49293688894 were cancelled/superseded before jobs by newer branch commits; do not count them as test failures.
- Public read-only: web crawl today of [inntime.ca](https://inntime.ca/) still shows the WooCommerce cake storefront/catalogue and legacy payment-after-checkout text. Web reader cannot retrieve /api/public/health or takatak.ca/cake-concierge/; container curl returns exit 6 for those hosts in this execution environment. No HTTP status, title or public SHA. No public DNS outage inferred. GitHub Status is All Systems Operational / Actions operational today, so no current global incident matches the runner failure. Firecrawl scrape not available because connected-app credits were exhausted.
- Drive handoff was reread; targeted searches for authentic WooCommerce product CSV still returned no export, only handoff/related docs.
- Remaining: authentic full WooCommerce CSV + active bakery UUID; authorized production PostgreSQL and host/runtime; independent restorable backup/restore rehearsal/rollback; real catalogue/variant/price/tax/stock/delivery/payment parity; exact-SHA owner approval and protected production environment; after authorized release, HTTPS health SHA and approved Stripe/Uber/SMTP/customer/merchant acceptance. Keep issue #5 open and PR #6 draft.
- No purchase, payment, order, external email/message, DNS/secret change, production write, reset, logout, merge or deploy. NOT LIVE CERTIFIED.

---

## Fleet supervisor continuation — 2026-12-14 08:03 EST

- Scope Cake Concierge only. PR #6 remains OPEN/DRAFT/UNMERGED; main ff30627028da0e38e1734c53cef651c955947953; code/test HEAD f2676a6ffe73bdc7f5a43071913ca02f579e1fef. The latest code changes are on the existing PR branch, not main.
- Read-only CI diagnosis for [run 49280381733](https://github.com/takatakca/cake-concierge/actions/runs/49280381733): raw GitHub Actions jobs API reports Build job 151621356460 and Database job 151621357241 each completed FAILURE in ~2 seconds, labels [ubuntu-latest], runner_id=0, runner_name empty, runner_group_id=0, runner_group_name empty, steps=[]; deploy job 151621378903 SKIPPED. Job wrapper gives logs_url=null; step endpoint returns []; log endpoint responds 404 BlobNotFound. Workflow source uses runs-on ubuntu-latest, not self-hosted. This proves no runner was assigned and no step started; it does NOT reveal the underlying GitHub scheduler/hosted-runner service cause. No runner-management/administration tool is exposed here. Current exact-head run [49292478934](https://github.com/takatakca/cake-concierge/actions/runs/49292478934) for f2676a6ffe73bdc7f5a43071913ca02f579e1fef is PENDING and jobs endpoint returned total_count=0 at last check. Do not classify it as code failure or success until jobs appear.
- Code/test progress: commit 6b22f975 validates stock status enum, manage-stock boolean, backorder policy and inconsistent onbackorder/no; missing stock state fails closed. Variable parent active state is derived from published flag plus active child variants; blank variation stock fields inherit parent-managed stock fields. Regression tests in tests/woocommerce-importer.test.ts. Exact fetched importer source compiled/executed with in-memory URL/fs/process/psql mocks: 35/35 assertions passed; covers valid transaction shape, dry-run no SQL, malformed numeric ID/stock, unknown stock/flags/backorders, missing stock status, variable parent outofstock with active children, and parent-managed inventory inheritance. This is NOT a Bun CI run, PostgreSQL test, or production DB test.
- Public checks: web crawl of [inntime.ca](https://inntime.ca/) retrieved today still shows WooCommerce cake storefront/catalogue. Web open cannot retrieve /api/public/health or takatak.ca/cake-concierge/; container curl to both domains returns exit 6 (resolver in this execution environment); no HTTP status/title/release SHA. Do not infer public DNS outage. Existing storefront untouched. Firecrawl live scrape unavailable due connected-app credit exhaustion.
- Drive handoff was re-read before work; targeted Drive searches for authentic WooCommerce product CSV still returned only the handoff/related docs, no source export.
- Remaining: hosted CI runner allocation; authentic all-column WooCommerce CSV + existing active bakery UUID; authorized production PostgreSQL and host/runtime; independent restorable backup, restore rehearsal and rollback; verified catalog/pricing/tax/inventory/delivery/payment parity; exact-SHA owner release approval and protected production environment; after authorized release, HTTPS health SHA and approved Stripe/Uber/SMTP/customer/merchant acceptance. Keep issue #5 open and PR #6 draft.
- No purchase, payment, order, email/external message, DNS change, production DB operation, secret operation, reset, logout, merge or deployment. NOT LIVE CERTIFIED.

---

## Fleet supervisor continuation — 2026-12-14 06:52 EST

- PR #6 draft, main ff306270. Corrected ambiguous numeric CSV identifiers and stock quantities (hexadecimal, exponent, sign, decimal spelling) in c95e58d0530d95623aae95d35e240311d45d7e4f; regression 5f4c78c534e1733316511513da783a7dc80450e9. Source blob 8173488436d6c9581572edb0c90c1f94b2f76976. 33 targeted before/after JS assertions and 20 assertions against fetched importer logic with mocked URL/fs/process/psql passed. Invalid inputs generated no catalogue write SQL; valid dry-run generated none; valid simulated commit generated one transaction. No actual DB connection or full Bun suite run. Strict decimal syntax is intentional; confirm authentic CSV format before import.
- Exact source run [49280167801](https://github.com/takatakca/cake-concierge/actions/runs/49280167801) FAILURE, Build 151620632907 and DB 151620633697 zero steps, deploy 151620660365 SKIPPED. No source-level CI result. Worklog 6db4df2c.
- 06:52:35 EST read-only GET https://takatak.ca/cake-concierge/ and /cake-concierge/healthz: web unavailable, curl exit 6 HTTP 000, no status/title/SHA; not proof of public DNS outage. Existing INNTIME site untouched.
- Next: recover exact-head runners; genuine CSV/active bakery UUID, approved host/DB and restore-tested backup/rollback, business parity, exact-SHA owner release approval, protected environment, live SHA and authorized operational acceptance. No production writes, merge, deploy, DNS, purchase, payment, order, external send, reset or logout. NOT LIVE certified.

---

## Fleet supervisor continuation — 2026-12-14 06:47 EST (start)

- PR #6 remains draft, main ff306270. Retried failed jobs of [49247953214](https://github.com/takatakca/cake-concierge/actions/runs/49247953214): accepted, then Build 151617042133 and DB 151617042547 failed with zero steps, logs 404 BlobNotFound, deploy 151617066888 skipped. No source-level failure inferred from zero-step runs. Main 47995927206 logs specifically identify invalid TypeScript `export type` in .mjs, already corrected on draft.
- Reproduced additional strict CSV bug against exact original blob 90e5bcf64b5c6a255174def374e1bc20958dce25: malformed `"Cake"junk` accepted as Cakejunk. Fix f68402948b0f8541abf17d01d9545c70f4b34237, regression ae3917b7844562184263f63d7a60152e8ac5461b, local Node syntax and 13/13 assertions passed; remote parser blob fe62f1fa31f252b0dbdee442bcc0bf0ebeafc21c matches locally tested bytes. Synthetic data only. Exact new test/source workflow [49279403330](https://github.com/takatakca/cake-concierge/actions/runs/49279403330) reports FAILURE; full hosted suite not certified. Worklog 75ba3c27.
- Public route requested by supervisor https://takatak.ca/cake-concierge/ and without slash, plus /healthz: web unavailable, curl exit 6 HTTP 000 (no response). No page title or SHA. Prior 404 is historical, not reconfirmed. README designates inntime.ca, not the takatak.ca subpath; preserve existing INNTIME shop and do not infer an approved cutover.
- Next: restore exact-head Build/DB runner evidence, then authorized authentic CSV/active bakery UUID, approved host and production DB, restorable backup/rollback, business parity, protected exact-SHA release approval and post-release live health/commerce acceptance. No production modification, merge, deploy, DNS, order, payment, purchase, external send, reset or logout. NOT LIVE certified.

---

## Fleet supervisor pass — 2026-12-14 03:43 EST (rank 12)

- Scope: Cake Concierge only. PR #6 open/draft/unmerged/mergeable, main `ff30627028da0e38e1734c53cef651c955947953`; inspected draft HEAD `dae7e296dc1821b9f462bf2321597cb95b996e19`. Compare with `49041017fac9278b25e44e51550051e0a8fadfdd` shows exactly one subsequent documentation-only commit touching five continuity files. Last application source remains that SHA.
- CI: [49178238392](https://github.com/takatakca/cake-concierge/actions/runs/49178238392) FAILURE, Build 151284667404 and Database 151284666927 both returned zero steps; deploy 151284678816 SKIPPED. Exact source run 49178040406 also FAILURE. Prior green 48859650551 on 5bb92f0e839a7743b7d260b138898a920f391312 (Build and DB succeeded, deploy skipped) cannot certify newer localization source; compare identifies application/test changes after it. Main run 47995927206 failed the regression test step; do not infer main is green.
- Live read-only verification: web retrieval and direct curl GET attempts for https://inntime.ca/, https://www.inntime.ca/ and https://inntime.ca/api/public/health failed in this session (curl exit 6, HTTP 000 = no HTTP response). No page title or public release SHA observed; no claim of public DNS outage. No changes to existing store.
- Drive restored and readable: https://docs.google.com/document/d/16lBzBzrWD3mIN2-jOyQFkDlbsmTJNPM4_J9uEK8TC5Q/edit?usp=drivesdk confirms owner choice Cake Concierge = inntime.ca, not cutover permission. Targeted Drive name search did not locate an authentic WooCommerce product export. The separate Pizza Inntime document refers to another repo and was not used as data. Supabase project inventory freshly returned five projects, none designated Cake Concierge/INNTIME and none matching the previously documented INNTIME ref. No database was queried or changed.
- Next: restore CI runner availability and run Build/DB for exact current application source; obtain authentic WooCommerce all-column/all-type/all-category CSV and existing active bakery UUID; identify authorized production DB/hosting; verify backup/restore rehearsal/rollback and business parity; obtain explicit exact-SHA owner approval and protected environment before release. Verify deployed health SHA and authorized Stripe/Uber/SMTP/customer/merchant flows after release. Keep issue #5 open and PR #6 draft.
- No production write, reset, logout, merge, deployment, purchase, payment, order, external notification, secret change or DNS modification. Not 100% LIVE certified. This checkpoint is documentation only.

---

## Latest continuation — 2026-12-13 18:18 EST

- PR [#6](https://github.com/takatakca/cake-concierge/pull/6) remains OPEN/DRAFT/unmerged. Branch `codex/woocommerce-postgres-catalog-20261208`; latest source-code HEAD `49041017fac9278b25e44e51550051e0a8fadfdd` (the subsequent notes commit will be documentation-only). No reset, merge or production deployment.
- Public EN/ES localization now covers the home hero/search/need shortcuts, tracking copy, guides teaser, category and product rails' static copy, custom-cake/partner/trust sections, bakery directory empty states, footer, catalogue controls/filters, FAQ, how-it-works, delivery zones, about, guide index and all four guide articles. Names, descriptions, city/area values and other live product/bakery data remain dynamic source data; search/filter values were not rewritten.
- Shared translation dictionary: **353 keys, 353 unique / 0 duplicates**. Static direct-call audit over changed TSX pages found no missing dictionary keys. Ten translation regression test blocks are present. Static assertions do not replace the full build/test run.
- Workflow for exact source SHA `49041017fac9278b25e44e51550051e0a8fadfdd`: run [49178040406](https://github.com/takatakca/cake-concierge/actions/runs/49178040406) completed FAILURE. The immediately preceding current-branch runs [49177280109](https://github.com/takatakca/cake-concierge/actions/runs/49177280109) and [49177508249](https://github.com/takatakca/cake-concierge/actions/runs/49177508249) showed Build and Database jobs ending before any step with `runner_id=0`, `steps=0`; Cloudflare deploy was SKIPPED. Runner unavailability is the repeated observed CI blocker; no source-level test failure is established. Current HEAD is not CI-certified.
- Release status: **NOT LIVE**. No production deploy, migration/write, real catalogue import, DNS change, payment, checkout, order, courier, email or public release-SHA proof. Required operator gates remain: authentic WooCommerce export and active bakery UUID; authorized production DB/host/runtime; independently restorable backup + restore rehearsal + rollback; verified product/variant/stock/price/tax/delivery/payment-policy parity; protected production environment and explicit exact-SHA owner approval; post-deploy HTTPS health SHA proof. Keep issue #5 open.
- Google Drive remains `DISABLED_BY_ADMIN` / `NOT_AVAILABLE` / `installed=false`; no Drive tools are available, so no Drive notes could be read or written. Separate requested repo `mwb-resto/miel-aissa` remains GitHub 404 for authenticated `takatakca`; do not substitute `takatakca/MIELAISSA.CA`.
- Public live checks: `mielaissa.ca` continues to show its static moved notice rather than a restored store; `inntime.ca/` and `inntime.ca/api/public/health` could not be retrieved in current verification, and there is no verified deployed SHA.
- No external email/message, purchase, paid test, payment, order, courier booking, signature, DNS/secret change, production data operation, merge, deployment or reset was performed.

---

## Current continuation — 2026-12-13 18:13 EST

- Repository/PR: `takatakca/cake-concierge`, PR [#6](https://github.com/takatakca/cake-concierge/pull/6), branch `codex/woocommerce-postgres-catalog-20261208`. Live GitHub metadata: OPEN, DRAFT, not merged, mergeable; base `ff30627028da0e38e1734c53cef651c955947953`; exact source HEAD `5d21b8a16dc8a4d4dd9a14065af0c8ac9c4a23c1`. No reset, merge or deploy.
- Public UI localization committed on this branch: homepage hero, postal-code entry copy, home-search heading/chips, need shortcuts, tracking lookup, guides, category rail, custom-cake steps, partner pitch, trust strip, bakery empty-state labels, footer and catalogue filters. Dynamic product, category and bakery data remains source data; search/filter parameter values were not rewritten.
- Regression coverage has 8 translation test blocks. Shared dictionary: **270 keys, 270 unique / 0 duplicates**. Static audit across touched TSX components: no missing direct `t()/translate()` calls and no missing entries in checked static arrays (need tiles, footer, guides, occasions, vendor points). Static verification only; the new tests/build are not certified because Actions never assigned a runner.
- Exact latest-head workflow [49177280109](https://github.com/takatakca/cake-concierge/actions/runs/49177280109), attempt 2, for `5d21b8a16dc8a4d4dd9a14065af0c8ac9c4a23c1`: Build job `151281928043` and Database job `151281927696` both completed FAILURE before starting a step (`runner_id=0`, `steps=0`, about 2–3 seconds; no logs). Cloudflare deploy job `151281942766` is SKIPPED. This is a runner/Actions availability failure, not evidence of failed test assertions. Targeted rerun reproduced it.
- Earlier run [48859650551](https://github.com/takatakca/cake-concierge/actions/runs/48859650551) is SUCCESS only for older source `5bb92f0e839a7743b7d260b138898a920f391312` (54 tests); it does **not** validate the current localization commits. Do not mark current HEAD green.
- Release remains NOT LIVE: no deploy, production migration/write, data import, DNS update, public release-SHA proof, payment, order, courier dispatch or customer email. Owner gates remain: authentic WooCommerce export and active bakery UUID; authorized production database and hosting/runtime; independent restorable backup, restore rehearsal and rollback; actual product/variant/stock/price/tax/delivery/payment-policy parity; exact-SHA owner approval, protected environment and post-deploy public health SHA proof. Keep issue #5 open and PR #6 draft.
- Google Drive reports `DISABLED_BY_ADMIN`, `NOT_AVAILABLE`, `installed=false`; no Drive tools are exposed, so no Drive notes were read/written. Separately, requested repo `mwb-resto/miel-aissa` returns GitHub 404 for authenticated `takatakca`; do not substitute `takatakca/MIELAISSA.CA`.
- External observations: `mielaissa.ca` serves the static moved notice, not a restored store. `inntime.ca/` and `inntime.ca/api/public/health` were inaccessible to current web verification; no public SHA for this repository is verified.
- No customer email/message, purchase, paid test, payment, order, courier booking, signature, DNS change, secret edit, production data operation or reset was performed.

---

## Contrôle CI — 2026-12-13 11:14 EST

- Run exact source [48859650551](https://github.com/takatakca/cake-concierge/actions/runs/48859650551) pour `5bb92f0e839a7743b7d260b138898a920f391312` : `completed / success`.
- Build job `150248341141` : SUCCESS. Bun tests **54 pass / 0 fail**, LIVE catalogue source audit, Vite/Nitro build, TypeScript, built Worker/customer pages, mobile checks 320px et 390px et artefact upload tous réussis. Le log contient deux refus curl initiaux sur 127.0.0.1:8787, suivis du message `Built Worker verified: release SHA, catalogue, empty cart, services and pricing.` et des deux validations mobiles réussies.
- Database job `150248340454` : SUCCESS. Migrations Supabase jetables, webhook leases, visibilité des commandes, checkout atomique, isolation tenant et tests importeur sur PostgreSQL jetable réussis. Aucun import de catalogue réel ni écriture de production.
- Déploiement Cloudflare `150250643758` : SKIPPED. Aucun déploiement, aucune migration de production, aucune preuve LIVE.
- Artefact `inntime-build` : ID `16562033374`, 1 619 803 octets, SHA-256 `e259c2373032aa795a4b1cb9f4598ecbde8af1b807bc920c04f26a0c89bef269`.
- La PR #6 reste OPEN / DRAFT / non fusionnée / mergeable (métadonnées GitHub vérifiées). SHA applicatif testé : `5bb92f0e839a7743b7d260b138898a920f391312`. Les mises à jour de continuité postérieures à ce SHA ne concernent que `WORKLOG.md`, `docs/AGENT_HANDOFF.md`, `docs/DEPLOYMENT.md`, `docs/PROJECT_STATUS.md` et `docs/TASK_QUEUE.md`; aucune modification applicative postérieure au code testé n'a été observée. Le HEAD documentaire exact est volontairement laissé aux métadonnées PR en direct afin que les mises à jour des notes ne rendent pas ce champ obsolète.

**Toujours non-LIVE :** export WooCommerce authentique + UUID de boulangerie active absents; DB/host/runtime de production et backup/restauration/rollback non vérifiés; rapprochement catalogue/prix/taxes/livraison/politique de paiement manquant; approbation exacte de release, acceptation Stripe/Uber/SMTP et preuve SHA publique absentes. Garder la PR en brouillon et l'issue #5 ouverte.

---

## 2026-12-11 — Continuation handoff: localized Cart/Devis; exact CI pending

**Repository:** `takatakca/cake-concierge` (private, direct access verified)  
**PR:** [#6](https://github.com/takatakca/cake-concierge/pull/6) — open, draft, mergeable, not merged  
**Branch:** `codex/woocommerce-postgres-catalog-20261208`  
**Source/test head at this checkpoint:** `5bb92f0e839a7743b7d260b138898a920f391312`  
**Earlier green source:** `0d284360f45f67be350d348c0b1df8b7444c15fc`, Actions [48674239289](https://github.com/takatakca/cake-concierge/actions/runs/48674239289) SUCCESS; this is not the newer source.  
**Newer source CI:** [48859650551](https://github.com/takatakca/cake-concierge/actions/runs/48859650551) pending, no jobs available at readback.

### Continuation changes
- Extended the shared FR/EN/ES translation dictionary for the Cart and disabled custom quote route.
- Localized Cart headings, empty state, checkout call-to-action, totals explanation and controls; added localized accessible names for remove, decrement and increment actions.
- Localized the Devis route labels, selectors, placeholders and honest unavailable notice. The button remains disabled; no submission, collection or external send is enabled.
- Added a regression test asserting English and Spanish translations for key Cart/Devis strings; static check reports 154 unique dictionary keys, no duplicates and 41/41 Cart/Devis calls mapped. The budget example is localized too.
- Refreshed the PR description so prior green CI and current pending source are not conflated.

### Verification boundary
- Latest readback found 48859650551 pending and no jobs yet; wait for Build + Database job conclusions before certifying this source. Do not report code/CI as 100% complete while pending.
- Exact prior CI run 48674239289 passed the previous application tree on 0d284360; source changes in this continuation were not part of that run.
- The earlier 53-test count applies to the prior run. The new test should increase the suite after CI confirms.

### Drive and side-effect audit
- Google Drive connector search returned `google-drive` with `DISABLED_BY_ADMIN`, `NOT_AVAILABLE`, `installed=false`; no Drive functions are exposed. No Drive note was changed or falsely reported as signed.
- PR #6 remains draft/open; issue #5 remains open. No email, quote, payment, purchase, order, courier, production DB write/migration, DNS, deployment, secret change, logout, deletion or reset.

**Signed — ChatGPT GPT-6.**

## 2026-12-11 — Continuation handoff (ChatGPT GPT-6)

**Repo:** `takatakca/cake-concierge` (private, direct access verified)  
**PR:** [#6 — WooCommerce/PostgreSQL catalog foundation](https://github.com/takatakca/cake-concierge/pull/6), still open/draft/mergeable  
**Branch:** `codex/woocommerce-postgres-catalog-20261208`  
**Exact verified PR HEAD:** `0d284360f45f67be350d348c0b1df8b7444c15fc` (base `ff30627028da0e38e1734c53cef651c955947953`; 82 ahead, 0 behind at last compare)  
**CI:** [run 48674239289](https://github.com/takatakca/cake-concierge/actions/runs/48674239289) SUCCESS on exact HEAD.

### Verified CI details

- Build job 149610788390 SUCCESS:
  - locked Bun install, **53 pass**;
  - read-only audit: `LIVE source audit: no preview catalogue imports in public routes and site components.`;
  - Vite/Nitro build and strict TypeScript succeeded;
  - built Worker checks passed for release SHA, catalogue, empty cart, services and pricing;
  - mobile language/help assertions passed at 320px and 390px;
  - build artifact uploaded successfully.
- Database job 149610787932 SUCCESS:
  - disposable Supabase migrations applied;
  - webhook lease, customer order visibility, atomic checkout, RLS/tenant checks passed;
  - WooCommerce catalogue migration test passed;
  - importer test used a three-row disposable CSV. Dry-run performed zero DB writes; repeated import/stock/parent pricing behaviour verified in temporary Postgres. No live catalogue data imported.
- Cloudflare deploy job 149612830102 SKIPPED as required by manual release guards. No production release was attempted.
- Artifact: `inntime-build`, ID `16467669610`, 1,617,621 bytes, SHA-256 `db13cd5c5bd69cf766bd6e664d246ed1097d4eb734a9c8dbfb26568dd08aa830`, expires 2026-12-17 23:46 UTC.
- Code fix `dc7f0675...` resolves the earlier Chromium `ENOTEMPTY` cleanup failure using bounded recursive cleanup retries. The final exact-head run proves the fix works.

### Current feature status rechecked

- FR/EN/ES selector and language persistence exist; browser locale fallback and Spanish persistence test pass. Translation map has 122 mappings only and untranslated strings fall back to French, so do not call the storefront fully translated.
- Assistance/help UI is mounted at the root and geometry/overlap tests pass at 320px and 390px; production AI/provider and support operations remain unverified.
- Privacy route provides FR/EN/ES data-use, rights and storage text. Optional analytics/recent-product storage requires opt-in and is erased on withdrawal. Privacy contact depends on `VITE_INNTIME_PRIVACY_EMAIL`; the route explicitly shows the contact address as pending if not configured. No legal compliance approval is established.
- No discount signup popup found.
- `/devis` custom-cake request form is deliberately disabled; it tells the user that no request has been sent. No SMTP/merchant notifications are configured/verified.
- Delivery time slots, corporate/repeat orders and gift cards remain outstanding.

### Live/competitor findings and access boundaries

- The last confirmed read-only INNTIME storefront observation in the prior session (2026-12-10) was the existing WooCommerce cake shop, not this Worker. On 2026-12-11 the web retrieval could not fetch the hostname and this runtime's DNS resolver failed; that is an environment limitation, not proof of public DNS failure. Search cache is last-crawled last month and still exposes old 1-hour/7-day/Québec-wide, late-hours, GPS, pay-after-checkout and minimum/fee/promotion claims. No public release SHA is verified.
- Fresh competitor review is in `docs/COMPETITOR_REVIEW_2026-12-11.md`, sourced from Les Glaceurs' FAQ and one product page.
- Targeted Gmail searches on 2026-12-11 did not find an authentic WooCommerce CSV attachment or active bakery UUID.
- Google Drive plugin discovery returned `DISABLED_BY_ADMIN`, installation policy `NOT_AVAILABLE`; connected browser tab access also failed because no originating browser context was available. **No Google Drive file was updated in this continuation.** The earlier Drive decision citation is preserved in `docs/DOMAIN_CONFLICT.md`; do not claim today's Drive write.
- No email sent or modified. No purchase, payment, order, courier, external message, production DB write/migration, DNS, deployment, secret edit, deletion, logout or reset.

### Exact remaining blockers / next actions

1. Obtain authentic WooCommerce export + existing active bakery UUID.
2. Owner identifies/authorizes production Supabase/Postgres project and hosting/runtime, plus independent backup, successful restore rehearsal and rollback.
3. Reconcile actual catalogue/stock/variants/prices/delivery and the existing store's business promises.
4. Complete/approve legal contact, promo terms, remaining translation coverage and notification path; no external sends.
5. Obtain explicit exact-SHA release authority and protected environment; only then deploy and verify public SHA. Keep PR #6 draft until the owner gates are satisfied.

**Classification:** PR code and isolated CI verified; project is not LIVE from this repository.



## 2026-12-10 — Session handoff (ChatGPT GPT-6)

**Repository:** `takatakca/cake-concierge` (private; direct fetch verified; PR #6 draft)  
**Branch:** `codex/woocommerce-postgres-catalog-20261208`  
**Current documentation commit:** `3171a01a5dfa7ae7d21d6bf6f3b9edd62c2c9936`  
**Code fix:** `dc7f0675ef1d70417dc15c89c33a65c36dc5f602`  
**Exact CI runs:** [48665227783](https://github.com/takatakca/cake-concierge/actions/runs/48665227783) failed only in mobile-browser profile cleanup after the route and mobile assertions passed; [48673485153](https://github.com/takatakca/cake-concierge/actions/runs/48673485153) was started against the code-fix SHA and completed with Build application and Database jobs successful, built Worker/mobile checks passing and Cloudflare deployment skipped. Subsequent documentation-only commits have new PR checks queued; fetch the newest run and verify it against the exact head before declaring that final head green.

### What changed in this session

- Read the current AGENTS.md requirements, existing worklog, status/queue/handoff, deployment/decision/domain notes, app workflow and setup/audit docs. Continued the active PR #6 work instead of creating a duplicate branch.
- Diagnosed run 48665227783 from job steps/logs: install, Bun security tests, read-only catalogue audit, build, TypeScript and isolated PostgreSQL migration/tenant checks succeeded. The built Worker smoke returned 200 for health, cakes, cart, services and pricing; mobile assertions passed at 320px and 390px. Node then raised `ENOTEMPTY` deleting Chrome's `Cache/Cache_Data` while a Chromium child still held it.
- Patched `scripts/verify-mobile-storefront.mjs` to use recursive cleanup retries (`maxRetries: 10`, `retryDelay: 250`) after the browser parent exits. Commit `dc7f0675...` triggered run 48673485153, which completed successfully for both required jobs. The later docs-only branch head is separately queued for checks.
- Read-only production check: `https://inntime.ca/` still serves the legacy WooCommerce cake store, not this repository's release. See `docs/PROJECT_STATUS.md` and `docs/COMPETITOR_REVIEW_2026-12-10.md` for the live claims and competitor evidence.
- Les Glaceurs was refreshed as a direct Montréal cake competitor. Their FAQ/product page currently shows portion-size and flavour choices, select products with 24-hour turnaround, custom-order lead times, and delivery around Montréal; see the dated report.
- Domain choice is clarified: the branch's 2026-12-08 Drive handoff citation says Matt chose Cake Concierge as the intended `inntime.ca` project. That is a product/domain intention, not a deploy, DNS, database-write or legacy-site replacement authorization.

### Hard blockers / boundaries

- No authentic WooCommerce product CSV or existing active bakery UUID was found. The importer remains unrun; no product/bakery data has been fabricated or imported.
- The intended production Supabase project and database/operator path are not verified; the project references a missing/denied Supabase project. Coolify host/runtime and the current live hosting control plane remain unverified.
- No verified offsite backup, successful restore rehearsal or rollback point for the current WooCommerce shop.
- The new PostgreSQL migration is tested only in disposable CI; production migration and Coolify self-hosted PostgreSQL compatibility are not certified.
- Stripe/Uber live operations, SMTP/SMS delivery, merchant/customer order acceptance and public release SHA were not tested. This session also explicitly prohibits payments, external operations and real orders.
- No DNS, deployment, secret changes, database writes to production, email/SMS, customer contact, courier booking, purchase, payment, deletion, logout or reset occurred.
- No Google Drive connector was available in this session; historical branch notes contain the owner decision citation, but no new Drive source was fetched.

### Exact next actions

1. Fetch the latest PR #6 head and newest workflow run; verify Build application and Database jobs for that exact SHA. If cleanup still fails, inspect the exact log and adjust only the test cleanup path.
2. Keep PR #6 draft/unmerged until exact-head CI is green and the import source UUID/CSV are supplied.
3. Obtain the authentic WooCommerce export and existing active bakery UUID; review importer dry-run only after a valid authorized development target is supplied.
4. Confirm production host/runtime, authorized database target, backup/restore and rollback out of band. Do not alter production during this session.
5. Any future release requires a protected, exact-SHA manual workflow and explicit release authority. No real commerce/third-party acceptance was attempted here.

**Classification:** development/integration; not LIVE from this repository.  
— ChatGPT GPT-6

## 2026-12-08 — Current detailed handoff (ChatGPT GPT-6)

**Branch / PR:** `codex/woocommerce-postgres-catalog-20261208` / draft PR #6. **Exact branch head:** `23f0fe3feb70c0ab300e0669e52fda21c8551260`. **Base:** `63c998b0c26d1e5d883d29de39f5b599e2112acf`. Compare: 57 commits ahead, 0 behind. GitHub PR endpoint reported mergeable=false at the last read; re-check before any merge. No commit from this branch is in main.

### Work done in this continuation

- Added `src/lib/catalogue.functions.ts`: public server-side catalogue queries using the Supabase/PostgreSQL RLS client; only active products, active bakeries and active/in-stock variants are exposed. Categories derive from real product category fields. Product option groups and options are read from PostgreSQL.
- Migrated `src/routes/index.tsx`, `src/components/home/Sections.tsx`, `src/routes/cakes.index.tsx`, `src/routes/cakes.$slug.tsx`, `src/routes/bakeries.tsx`, `src/routes/bakeries.$slug.tsx`, `src/routes/recherche.tsx`, `src/lib/catalogue-search.ts`, `src/lib/recommendations.ts`, `src/components/site/CakeCard.tsx`, `src/components/site/QuickView.tsx`, `src/components/site/ProductFilters.tsx` to use the active DB catalog instead of mock products and bakeries.
- Migrated `src/lib/favorites.ts`, `src/components/site/FavoriteButton.tsx`, `src/routes/favoris.tsx` to persist signed-in favorites in `customer_favorites` under RLS; guests retain local favorites and can merge them after sign-in.
- Updated `src/lib/checkout.functions.ts` to price product add-ons only from the selected product's PostgreSQL option groups; browser labels/prices are ignored. Option IDs must be UUIDs, duplicates are rejected, group min/max selection limits are enforced.
- Updated cart/checkout presentation (`src/store/cart.ts`, `src/routes/cart.tsx`, `src/routes/checkout.tsx`, `src/components/site/CartDrawer.tsx`) to remove fabricated browser tax/service/delivery estimates. Server-calculated pricing remains authoritative.
- Updated authenticated reorder and admin image catalogue to resolve current products/variants from the DB. Removed the admin checkout-test route from the production route tree.
- Added strict WooCommerce CSV parser and tests (`scripts/woocommerce-csv.mjs`, `scripts/woocommerce-csv.d.mts`, `tests/woocommerce-csv.test.ts`); added PostgreSQL importer `scripts/import-woocommerce-csv.mjs` with idempotent source IDs, active stock rules, variant creation, explicit unsupported-type failures, no bakery creation, dry-run by default and explicit `--commit`.
- Added importer tests `tests/woocommerce-importer.test.ts`, structural RLS/migration test `supabase/tests/woocommerce_catalog_foundation.sql`, and added that SQL test to `.github/workflows/inntime.yml`.
- Migration `supabase/migrations/20261208000100_woocommerce_catalog_foundation.sql` adds WooCommerce IDs, SKU, stock fields, active variants, product option groups/options and user favorites. Public option reads are scoped to active products and bakeries.

### Verification actually observed

- Earlier PR-head workflow [47995218585](https://github.com/takatakca/cake-concierge/actions/runs/47995218585) passed Build application and isolated Database migrations/tenant isolation, with deployment skipped, on SHA `235c2626a7e2c7c0c2340d97864dfb16fa93701d`.
- The current head `23f0fe3...` has **no current workflow run/status attached** in the last GitHub check. Later route changes, importer tests and the final workflow SQL step are not CI-certified yet. Do not cite the earlier green run as proof for the current head.
- Current PR remains draft; do not merge until exact-head CI succeeds and mergeability is rechecked.

### Data and owner blockers

- Drive handoff note records Matt's 2026-12-08 decision that Cake Concierge is the intended project for `inntime.ca`; this records domain choice only, not permission to change DNS or cut over. Existing public host still serves WooCommerce.
- No authentic WooCommerce export CSV or active bakery UUID was found in the project Drive note. The importer has not been run and no catalogue rows were written.
- No authorized production DB credentials/project or verified host/backup/restore point was available. The branch migration is still in the existing Supabase/PostgreSQL integration; Coolify self-hosted PostgreSQL connection and migration are not verified.
- Standard WooCommerce attributes are stored on variants, not auto-created as add-on groups. True add-ons need explicit merchant/source data; no values are invented.
- `/devis` now reads real bakery names but explicitly does not claim that a quote request was sent; the merchant notification channel is not connected. SMTP-only customer/vendor notifications remain unverified.
- No Stripe charge/refund, Uber quote/dispatch, email/SMS, production migration, DNS change, deployment or customer order was performed.
- No /services or /pricing route source was found in the repository; the public domain remains the legacy WooCommerce storefront, so public app route/SHA acceptance is not available.

### Exact next steps

1. Re-read this handoff and PR #6. Verify current branch HEAD and latest PR checks. Obtain a real CI run for the exact head `23f0fe3...` (new commits created by the GitHub connector have not surfaced new workflow runs so far); fix tests/build/type errors.
2. Run the read-only LIVE parity audit on the exact branch and ensure no public route/component imports `@/data/mock`.
3. Obtain the actual WooCommerce Products CSV and confirmed active bakery UUID; run importer dry-run against the authorized PostgreSQL target, inspect generated SQL, then only run `--commit` after the owner authorizes the target/write. No product data should be invented.
4. Complete remaining language selector, registration discount popup (amount only from notes), mobile help bubble and Loi 25 consent/rights flow.
5. Implement/verify SMTP notifications and remaining commerce features only with authorized provider configuration; no external send or billable provider operation without Matt's explicit YES per item.
6. Keep issue #5 open until host/backup/rollback, public SHA and authorized real order/payment/delivery acceptance are proved.

— Taktak
## 2026-12-08 — Additional review / competitor / importer correction

- Direct competitor research: Les Glaceurs. Their site exposes category/collection navigation, size/portion and flavour variants, custom-cake lead times, clear paid-order → preparation → packing → delivery/tracking or pickup workflow, and delivery-area/fee information. Sources: https://lesglaceurs.ca/collections/gateaux ; https://lesglaceurs.ca/products/gateau-collection-couture ; https://lesglaceurs.ca/pages/faq . Opportunities: clear real variant/portion configuration, stock/prep lead time, pickup/delivery choice and status tracking, plus a separate corporate/custom quote path. Public research only; no competitor data reused.
- Review of importer found and corrected a malformed source-code statement block before asking for CI. Current importer head commit: `2677a4e4e5152a5f4aee99605075c05747994142`. It also requires DATABASE_URL and computes a variable product's base price from imported variation prices when WooCommerce parent price is blank/zero.
- CI lookup for the exact head returned no workflow run yet; do not claim tests or build passed. PR #6 remains draft/open, not merged. Confirm GitHub Actions check arrival and inspect logs.
- No CSV or bakery UUID supplied; no migration applied or import run. UI mock routes remain unchanged. No production or Stripe actions.

---

## Concurrent direct — Les Glaceurs (public-site review, 2026-12-08)

- Their public store has structured product collections and filters, including cakes, custom cakes, corporate, wedding/events, vegan and seasonal collections. Product pages expose structured choices such as size/portions and cake flavour, plus a 48-hour order lead time for at least one custom collection. Source: https://lesglaceurs.ca/collections/gateaux and https://lesglaceurs.ca/products/gateau-collection-couture
- FAQ documents a clear fulfillment journey (paid order → confirmation → preparation → packaging → courier/tracking or pickup), service areas across Montréal, North Shore and South Shore, and delivery fee range $9.99–$29.99. Source: https://lesglaceurs.ca/pages/faq
- Competitive opportunities for Cake Concierge: (1) expose real variant/portion/option groups at product level; (2) make availability, preparation lead time and pickup/delivery choice explicit before checkout; (3) maintain clear order-status and tracking milestones; (4) create dedicated corporate/custom quote paths without pretending standard products are customizable.
- This is public competitor research only. No prices/features copied into INNTIME catalogue; no competitor data imported. Do not treat these public details as Cake Concierge business rules.

---

## 2026-12-08 — PostgreSQL WooCommerce catalog preparation (Taktak)

- Created additive migration `supabase/migrations/20261208000100_woocommerce_catalog_foundation.sql`: extends existing products/product_variants with WooCommerce source identifiers, SKU, stock/permalink and attributes; adds normalized product option groups/options and customer-owned favorites with RLS. No catalogue/product/bakery rows are seeded. Existing bakeries/products/product_variants tables are reused.
- Created `scripts/import-woocommerce-csv.mjs`: parses WooCommerce CSV, requires DATABASE_URL + an existing active bakery UUID, defaults to dry-run and requires explicit --commit; writes only supplied source rows via psql transaction. Product attributes are imported as option groups/options; variations become product_variants. It does not create bakery records.
- Importer requires PostgreSQL client CLI `psql` and a valid database URL. No pg dependency or lockfile change was introduced.
- Current branch: `codex/woocommerce-postgres-catalog-20261208`. Commits include migration `2c60690a`, importer `92de7302`, importer corrections `a646740f` and `5c65624e`, worklog claim `65e355ee`.
- No CSV was available, no catalogue data imported, no database connection or migration applied, no live data changed. Importer not executed and CI not run yet. This is a preparation commit series, not production certification.
- Matt's exact remaining gesture: export all products from WordPress `inntime.ca` → Products → All products → Export (all columns, all product types/categories), then deposit CSV. Also confirm the existing active bakery UUID to bind imported products. Do not use Pizza Inntime files/catalogue.
- Domain decision: Matt confirmed Cake Concierge = `inntime.ca`; this is no longer an ownership blocker. This does not authorize production cutover, backups/restores, DNS, payments, Stripe, Uber or customer messaging.
- Next: review SQL/importer, validate syntax and migration on disposable CI database; test dry-run with real owner-provided CSV; fix importer idempotency/attribute edge cases if needed; connect public product/bakery/favorites/recommendation/quick-view routes; compare direct competitor Les Glaceurs; only then consider merge after green CI. No production deploy.
- Signed: Taktak.

---

# INNTIME.CA — Agent handoff

## 2026-12-21 — PR #7 CSV correction

- Parent `33a03929a1545483b54039d600e9d97cb6c034bf` accepted malformed suffixes after a closing CSV quote. This commit rejects them, retains valid empty quoted fields and adds regression coverage to the existing Bun suite. Exact source tested through Node 24 adapter: old 6/7, corrected 7/7; `node --check` passed. Full Bun/build/DB and exact-head hosted CI not verified. Previous run 50736926096 failed at Actions budget gate. No merge or deployment; follow PR #7 and wait for hosted CI, then manual release and issue #5 domain decision. Signed ChatGPT / TAKATAK A–C.

## 2026-12-06 — Final session source/CI readback (latest)

- **Last source SHA:** `e1c71c8d8b930a3bfe682b20b8f63851da1c1e27` — expanded LIVE parity scanner to include every public commerce route/site component. Previous source commits: `e5bbd7586989a617739ed44d6bed4cc8b309890f` (fail-closed real fulfillment), `c243544b05bb837b0bb18daa34c24a74c4a9c62a` (reject production demo catalog seeding), `779065e40d190d5169febca4814fc6767e2deb51` (verified DB catalogue-only AI suggestions), `7634590b4ee6b3623c336c34964869308d134ef3` (fail closed unless explicit development/test runtime), `5fb42f64fd7a6f807a09356bf06b4a2c931b046f` (manual approved-SHA deployment gates). Documentation revisions follow; query latest `main` HEAD.
- **Validation actually observed:** GitHub Actions `47614252612` at code SHA `5fb42f64...`: **Bun tests, read-only LIVE preview audit, Vite/Worker build, strict TypeScript and built-Worker verification all passed** in the `Build application` job. Its isolated Supabase database job was **still running** when last checked, so full workflow was not yet green. Last fully successful workflow before these changes was `47590472394`. Latest changed scanner SHA `e1c71c8d...` had a pending workflow `47614360064`, not yet green.
- **No live operations:** no purchases, checkout, transactions, Stripe/Uber calls, email/SMS, domain or DNS changes. Production still serves the old WooCommerce shop. Deployment job skipped/blocked by owner choice, preview catalogue parity and exact release SHA approval.
- **Google Drive/GitHub conflict proof:** current separate public `takatakca/INNTIME.CA` / PR #2 is for Pizza Inntime and claims the same hostname as this private cake-delivery app. Drive master brand register and coordination notes distinguish the projects, but past entries call the current site empty; today's public website observation overrides that stale claim. See `docs/DOMAIN_CONFLICT.md`.
- **Exact next action:** inspect current `main` Actions to confirm every build+DB job or fix failures. Complete live product route migration and authorized Supabase setup without synthetic stock. Matt must decide domain ownership and explicitly approve *each* external/paid release operation. Keep `INNTIME_DEPLOY_TARGET` off and never dispatch until host, rollback and owner-approved SHA are verified.

---


## 2026-12-06 — LIVE-only source work and two competing INNTIME projects

**Branch/repo:** `takatakca/cake-concierge` / `main`. PR #4 was already merged before this session; baseline main SHA `b42c7fc01512943d7f5b21e694fcbb16329e23b8` (merge of atomic checkout and migration checks). Last green baseline Actions run `47590472394`: Bun security tests, Vite build, TypeScript check, Worker verification and isolated database checks all passed. Cloudflare deploy skipped. The code edits in this session extend that baseline. **Last source commit prior to this handoff:** `5fb42f64fd7a6f807a09356bf06b4a2c931b046f`. Query GitHub `main` HEAD for this handoff's own SHA.

**What was completed:**
- Added `src/lib/simulation-policy.ts` and tests. Synthetic Uber quotes and deliveries are forbidden in production or unknown runtime environments; explicitly opt-in only with `INNTIME_ALLOW_SIMULATED_FULFILLMENT=true` and `NODE_ENV=development|test`.
- Removed unused `src/lib/uber.functions.ts` endpoint that could independently call Uber without the live/delivery mode checks. `src/lib/checkout.functions.ts` refuses demonstration catalog seeding in production even if legacy flag is enabled.
- `src/lib/concierge.server.ts` now uses the verified active `products`/`bakeries` Supabase data for its product facts and no longer uses preview data as “real”; removed fake product navigation until `/cakes/$slug` is migrated. Added `src/lib/verified-catalog.ts` and tests.
- `.github/workflows/inntime.yml` now audits the preview commerce-route imports on development CI and blocks Cloudflare deploy unless invoked manually for an exact Matt-approved SHA, approval reference and domain decision. New `scripts/assert-live-readiness.cjs` blocks publishing while demo catalogue persists. CI development builds remain possible.

**LIVE and Drive evidence:** Read-only `https://inntime.ca/` on 2026-12-06 still presents the established cake-delivery WooCommerce storefront. The new application's fingerprint was not confirmed on that hostname. Drive's `00 — FICHIER MAÎTRE` and coordination docs distinguish `cake-concierge` from `takatakca/INNTIME.CA`, an additional public repository for Pizza Inntime with open PR #2 on the same hostname. Verified both GitHub repos. This is a **real competing deployment claim**, captured in `docs/DOMAIN_CONFLICT.md`. Nightly Drive note `NOTE-NUIT-2026-12-05.md` says the cake-concierge agent started; it is not release evidence.

**No external operations:** No purchases, refunds, Stripe calls, Uber bookings/quotes, email/SMS, DNS modifications, domain purchases or production deployments. The live site check was read-only; tests are isolated, and nothing was submitted to the shop.

**Known blockers:** Domain ownership decision by Matt, current WooCommerce host/backup/restore, approved cake-concierge Supabase project (historical ref `wesxnvaojjkedkoklfbk` inaccessible), real merchant product/variant parity, guest checkout business rules, authenticator callbacks, and authorized Stripe/Uber/notification provider acceptance. The preview product routes still use `@/data/mock` and intentionally fail deployment parity guard. No provider transaction or public SHA proof was obtained. Issue #5 tracks cutover; do not bypass it. This documentation is not a release.

**Exact next actions:** (1) Verify final latest GitHub Actions result for this session's exact HEAD SHA; fix any genuine test/build/type errors. (2) Implement tenant-scoped real products/variants/merchant routes and compare with live WooCommerce catalogue under read-only access, without posting orders. (3) Obtain Matt's **explicit per-item decision** on hostname target and each proposed external/paid operation; no automatic permissions. (4) Only after approved host, backup, live merchant reconciliation and controls pass, manually dispatch the release with exact SHA and verify HTTPS application fingerprint.

---


## 2026-12-05 — Checkout, database and public storefront

Latest application source `e9d55aba9c4e52119b06251d879c06c3c9cc9d63`, [PR #4](https://github.com/takatakca/cake-concierge/pull/4). The checkout server sends its calculated prices and line modifiers to one service-role database transaction. Quote consumption, order, items and modifiers roll back together on failure. The vendor write retains its authorization check and status predicate. Assigned staff can read orders from their bakery. Apply the paired migrations and application together on the selected environment. An old application still writing through customer credentials cannot use the tightened grants.

[Database run 47589116739](https://github.com/takatakca/cake-concierge/actions/runs/47589116739) applied the original 19 migrations and executed the service-role webhook regression. [Worker job 145892235665](https://github.com/takatakca/cake-concierge/actions/runs/47589489746/job/145892235665) verified the generated release SHA, catalog and guest cart in a local Worker. [Application-source CI](https://github.com/takatakca/cake-concierge/pull/4/checks) covers the additional checkout and staff migrations, two bakery tenants and transactional rollback. Final PR and main CI receipts are recorded in the PR conversation.

Production evidence from the existing WooCommerce shop: homepage and product returned HTTP 200, the Strawberry Shortcake variation 1246 (fraise, oreo, chandelle) was available for CAD 36, and the guest cart contained the product after adding one. No order submitted. The application fingerprint at `/api/public/health` returned HTTP 404. The configured Supabase project denied management access. Next: obtain the hosting application, intended database access and WooCommerce restore point in [release issue #5](https://github.com/takatakca/cake-concierge/issues/5), validate provider transactions and merchant reconciliation, then verify the published SHA and end-to-end order. — Taktak (Codex)

## 2026-12-05 — Pull-request verification restored

**Hosted verification:** [run 47489624967](https://github.com/takatakca/cake-concierge/actions/runs/47489624967) completed successfully at 2026-12-05 06:35 UTC on workflow source `4021d00c62ee39e5bf90f37f3e5c93fce6833837`: locked install, security tests, build, strict typecheck and artifact upload all ran successfully on a real hosted runner; Cloudflare deployment was skipped. The `inntime-build` artifact is actually present: ID `15919662819`, 3,510,256 bytes, SHA-256 `301883530a84abd03d83d29c3f65c05bf8818bdbd5e2518b9eaa27faa9c71cc1`. Verify the subsequent documentation head's checks before merge.

The fresh initial run exposed an empty-artifact warning because `.output/` is hidden. The workflow now includes hidden files only under the existing `dist/` and `.output/` build paths and treats missing output as an error. The generated local bundle contained 214 files and no dotenv files or nested dotfiles; no application source or credentials were added to the artifact scope.

**Latest workflow/source commit:** `4021d00c62ee39e5bf90f37f3e5c93fce6833837`, PR [#3](https://github.com/takatakca/cake-concierge/pull/3), branch `codex/inntime-pr-build-checks-20261205`; baseline main `271718868381649cc23f22c473ee27bff309e317`. This documentation update follows the workflow commit. Historical sessions below retain their original observations; their runner diagnosis is not a current result.

**Completed:** Added `pull_request` verification for main, isolated concurrency by ref, and restricted the existing Cloudflare deploy job to an explicitly configured main push or main manual dispatch. PRs and manual runs on other branches cannot deploy. The app, lockfiles, provider flags, secrets and target settings are unchanged.

**Evidence actually executed, 2026-12-05 06:30 UTC:** Reconstructed the full isolated checkout and verified all 246 Git blobs by SHA and length. Bun 1.3.14 locked install, all 33 tests across seven security suites, Vite/Cloudflare build and strict TypeScript check after route generation all passed locally. Generated route-tree changes were excluded from the commit. Workflow shape and the deploy gate were checked across 18 event/ref/target combinations. Exact hosted CI receipts are attached to PR #3; inspect its latest head before merging. The old run `38953586331` cannot be rerun because it is over one month old, so its 403 is not evidence of a present runner quota failure.

**Deployment evidence:** No publication, DNS change, database migration, Stripe/Uber call or live activation occurred in this repair. Local compilation does not certify the existing INNTIME storefront or a production source SHA.

**Known blockers and exact next action:** Confirm green hosted checks for the final PR #3 head, merge after coordination, and verify main. Then use only an approved INNTIME database and Stripe/Uber test environment for the outstanding migration, tenant/RLS, payment/refund/webhook and courier acceptance. Catalog/service parity, notifications, host/backup/rollback and actual HTTPS release-SHA evidence still gate production.

---

**Last updated:** 2026-10-15
**Repository:** https://github.com/takatakca/cake-concierge
**Default / release branch:** `main`
**Last updated:** 2026-10-16

## 2026-10-16 — Courier reservation safety (additional work)

**Completed:** `src/lib/delivery.functions.ts` reserves the unique delivery database row prior to Uber HTTP dispatch and updates the reservation only after Uber returns a usable delivery ID. A duplicate/concurrent request finds that reservation rather than issuing another Uber request. An ambiguous provider timeout/failure retains an audit row and requires manual reconciliation. The admin retry path refuses any real-provider record, and test retries require an eligible order. **Last source SHA:** `e2171c15cd696129547b2817c110d5872ea0c219`. No real provider call executed.

**Validation gap:** The private repository's GitHub-hosted runners still fail before steps begin. Neither the refund code nor the courier reservation code has passed `bun test`, a new build/typecheck, Supabase RLS tests or Uber API tests since the changes. Real quote expiration, returned fare and webhooks require provider-side validation. Existing site/DNS unchanged.

**Exact next step:** Restore CI runner access (check repository/owner Actions billing and runners), run the full pipeline, use an authorized isolated INNTIME Supabase+Stripe environment for refund E2E, and test Uber quote->reservation->delivery->callback plus retry/timeout reconciliation **before** enabling any live flag.

---


## 2026-10-16 — Stripe refund workflow implementation

**Completed code work:** Added admin-only full-refund server action, Stripe API call with one stable per-order idempotency key, provider amount/ownership assertions, Supabase `refunds` audit and operator note, guarded refund form on the administrative order page, links in admin refunds listing, Stripe webhook full-refund reconciliation, and protections stopping vendor fulfillment / courier dispatch after any refund. Added `tests/refund-policy.test.ts` (4 new Bun test cases) and `INNTIME_ENABLE_LIVE_REFUNDS=false` in `.env.example`.

**Main source commit through:** `4d8883f1f679db6a8afe9edab9dd38e300a6b957` (courier/refund integrity guard). This handoff is a subsequent documentation commit; query live GitHub HEAD for exact latest SHA.

**Changed paths:** `src/lib/refund-policy.ts`, `src/lib/refunds.functions.ts`, `src/lib/delivery.functions.ts`, `src/routes/api/public/webhooks/stripe.ts`, `src/routes/_authenticated.admin.orders.$orderId.tsx`, `src/routes/_authenticated.admin.refunds.tsx`, `tests/refund-policy.test.ts`, `.env.example`, `WORKLOG.md`, `docs/PROJECT_STATUS.md`, `docs/TASK_QUEUE.md`, `docs/DEPLOYMENT.md`, `docs/DECISIONS.md` and this handoff.

**Verification actually executed:** Read `AGENTS.md`, all continuity docs, source and last GitHub SHA; searched open PRs/issues (none). Checked GitHub Actions failure state before coding: most recent historical `38853178226` failed with no runner or executed steps. Wrote 4 regression tests but did not run Bun, Vite or TypeScript on the new SHA because Actions runners are unavailable; no local full checkout of the private repo. No Stripe refund, production charge, database migration or courier was executed.

**Current deployment status:** Private GitHub `main` contains source commits. Cloudflare deploy remains gated and skipped. No verified association between this app and production `https://inntime.ca`; do not change DNS/current public store.

**Known risks/blockers:** Need to fix GitHub-hosted runner provisioning (inspect Actions UI/settings/billing), identify authorized INNTIME Supabase database, run migration `20261015122100_stripe_webhook_atomic_claim.sql`, test permissions/RLS and test-mode Stripe refund/webhook (including duplicate attempts and delayed updates). Full/partial refunds on deliveries already progressed need manual reconciliation; do not expose those as automatic actions. Merchant catalog/legacy shop fulfillment parity, auth/Google callbacks, notifications and Uber delivery test remain incomplete.

**Exact next action:** Restore Actions execution; then run `bun install --frozen-lockfile`, `bun test tests/`, `bun run build`, `bunx tsc --noEmit`. Fix errors. On approved isolated INNTIME DB/test Stripe keys, apply outstanding migrations, exercise payment success and refund created/updated/webhook through the admin UI, verify orders and ledger, and only then consider a production host configuration with backup and live release SHA proof.

---


## 2026-10-16 — Vendor and courier authorization (latest verified source)

**Last completed task:** Prevent merchants from marking real Uber Direct deliveries delivered or failed manually; guard state transitions against stale UI actions; keep paid-order cancellation from silently abandoning a captured charge; allow RLS-verified assigned bakery staff to operate their own store.

**Last source commit pushed:** `fcf730671690455bd434327bc80048a69a658ac2` (paid_at webhook-confirmed prerequisite for fulfillment; reject paid statuses). Documentation is committed after it; verify current GitHub SHA. Branch `main`, private repo `takatakca/cake-concierge`. No force push, no unrelated agent changes overwritten.

**Changed:** `src/lib/vendor-delivery-policy.ts` (new), `tests/vendor-delivery-policy.test.ts` (new), `src/lib/delivery.functions.ts` (merchant delivery gate, CAS transitions, staff permission, paid_at fulfillment prerequisite and paid cancellation block), `src/routes/_authenticated.vendor.tsx` (hide manual live courier / paid cancel controls), `src/lib/vendor-authorization.ts` (verified staff), `tests/vendor-authorization.test.ts` (staff checks); plus the five continuity documents and `WORKLOG.md`.

**Commands and evidence:** Reviewed `AGENTS.md`, existing handoff, open issues/PRs (none), main SHA and prior runs. Last pre-current implementation successful CI was `38624173521` at `d764124e` with 19 Bun tests, build and TypeScript. New workflow `38852951996` failed at job startup, **`runner_id=0` and zero steps**, so there is **no verified build/test for the October 16 code**. No SQL migrations or real Stripe/Uber transactions were executed.

**Remaining blockers:** GitHub Actions runner/account provisioning; no dedicated INNTIME Supabase project confirmed or migration `20261015122100_stripe_webhook_atomic_claim.sql` exercised; no authorized Stripe test-mode webhook/PaymentIntent/refund run, courier test dispatch, notification system, complete catalog or agreed fulfillment parity. Existing public `inntime.ca` must not be overwritten. Conditional Cloudflare deploy was skipped; **no release verification**.

**Next exact action:** Inspect GitHub Actions billing/settings and runner details to restore job execution; run `bun install --frozen-lockfile`, `bun test tests/`, `bun run build`, `bunx tsc --noEmit` on the current commit. On an **approved isolated INNTIME DB**, apply migrations and run `supabase/tests/stripe_webhook_claim.sql`, test actual merchant/customer RLS. Then implement/test Stripe refund and notification flows with test keys before enabling vendor paid-order cancellation, live charges or public DNS cutover.

---


## 2026-10-15 — PaymentIntent persistence reprise (latest session)

**Last completed code task:** Server-verified Stripe PaymentIntent ownership, amount and currency on creation and idempotent replay; fail-closed storage of the same intent against the original user's order using checked service-role writes; verification of the saved payment record before giving the browser its secret. Payment recovery uses the same server-owned status-scoped update and saved-record checks. Added a pure integrity assertion and four regression tests.

**Latest code commit:** `f419d61470a2474f8f6bea2a3623d84f3d62763f` (tests). This documentation update creates a later commit; verify HEAD. No source changes from another agent were overwritten.

**Changed files:** `src/lib/checkout.functions.ts`, `src/lib/payment-recovery.functions.ts`, new `src/lib/payment-record-integrity.ts`, new `tests/payment-record-integrity.test.ts`, and refreshed `WORKLOG.md`, `docs/PROJECT_STATUS.md`, `docs/TASK_QUEUE.md`, `docs/DEPLOYMENT.md`, `docs/DECISIONS.md`, `docs/AGENT_HANDOFF.md`.

**Actual validations:** GitHub `main` and the prior 2026-10-15 agent's commits were verified. Last confirmed passing workflow remains `38624173521` for SHA `d764124e` (19 tests, Vite build and TypeScript before the atomic webhook / new checkout changes). New GitHub Actions runs, including `38774146177`, failed with `runner_id=0`, **zero steps** and no logs. This establishes an Actions runner provisioning/access blocker, not a compilation diagnosis. The SQL regression for the new Stripe RPC has not been executed. Four new Bun tests were committed but **not run**.

**Known deployment and integration blockers:** No live INNTIME Supabase database identified in the connected Supabase project list; DO NOT use TAKATAK STAGING, FESTI ICE, the TAKATAK dashboard, FOODHUB or ALKAO as a substitute. No configured/verified production host or runtime secret bindings; Stripe test webhook/PaymentIntent settlement and Uber Direct dispatch are untested. Cloudflare deployment remains gated and was skipped; https://inntime.ca continues as legacy storefront, **not confirmed deployed from this repository**.

**Exact next action:** Determine reason hosted runners cannot start in GitHub Actions settings/billing (job fails with no steps); after resolving, run `bun install --frozen-lockfile`, `bun test tests/`, `bun run build` and `bunx tsc --noEmit`. Confirm `claim_stripe_webhook_event` migration and SQL regression on the authorized isolated INNTIME test database, then end-to-end test Stripe. Finish catalog/fulfillment parity and verified release fingerprint before touching public production DNS.

---
**Latest code commit:** `bc1fc3b49953ce1387bedd34a5fe37ff13c718bc` (vendor authorization regression tests). **Latest worklog commit:** `928240767b47cac8bea0f2b08c5fe9ea34ba2e1b`. This handoff document is a subsequent commit; query GitHub HEAD for the final SHA.

## Latest session: 2026-10-15 — atomic Stripe event processing

**Last completed task:** Replaced webhook event claim races with a PostgreSQL atomic lease RPC, bounded claim ownership through random tokens, and added protection from delayed failed Stripe events overwriting successful payment rows. The code and migration have been **pushed to `main`, not validated in a real INNTIME Supabase project**.

**Latest source code commit:** `ba804ec5e135a4a75777b0e8b6fcc79f113f2cb8` (Cloudflare release health SHA verification); latest business logic `737e6fea150b30b35915d46ca2a59b24e5091167` (out-of-order payment failure safety), plus SQL test `c5a1f0ec395c9696b06cd2ebc560fc0b9c7fe17b`. **Latest worklog commit before this handoff:** `b1a691c7ba3d4ca0227a0afe52014716f7273fa4`. This handoff commit advances HEAD again: verify the exact final SHA from GitHub.

**Files modified / created:**
- `supabase/migrations/20261015122100_stripe_webhook_atomic_claim.sql`: adds lease columns and `claim_stripe_webhook_event` RPC, limited to `service_role` with `SECURITY INVOKER`.
- `src/routes/api/public/webhooks/stripe.ts`: calls the atomic RPC, checks the token when completing/failing, avoids downgrading successful payments on delayed failure events.
- `src/integrations/supabase/types.ts`: claim RPC / new lease column types.
- `supabase/tests/stripe_webhook_claim.sql`: transactional regression test for claim, duplicate, retry, stale lease and public grant denial.
- `.github/workflows/inntime.yml`: Cloudflare deployment now requires approved `INNTIME_DEPLOY_HEALTH_URL` and verifies exact GitHub SHA at the published HTTPS endpoint.
- `WORKLOG.md`, `docs/TASK_QUEUE.md`, `docs/PROJECT_STATUS.md`, `docs/DEPLOYMENT.md`, `docs/DECISIONS.md`: state of implementation, blockers, test requirements and decisions.

**Commands / verification executed:**
- GitHub connector checked private repository access, `main`, open PRs/issues, migrations, source, previous agent log and multiple GitHub Actions runs.
- Last confirmed passing pipeline **before this session's changes**: `38624173521` at SHA `d764124e...`, with 19 Bun tests, build, TypeScript check.
- After the 2026-10-15 changes, GitHub Actions runs such as `38734447621` and `38735240948` were marked **failure without any job steps, runner identity (runner_id = 0), or available logs**. This does *not* establish source compilation failure or success. Repeated fresh runs reproduced the same pre-runner state, so do not blindly retry indefinitely.
- `supabase/tests/stripe_webhook_claim.sql` was written, **not executed**. The target INNTIME database is not identified or authorized in this session, so no migration was applied to a live database.
- Public `https://inntime.ca/` checked on 2026-10-15: still shows the legacy delivery storefront, including one-hour service and payment-after-checkout terms. New `/api/public/health` did not provide a verifiable version fingerprint. No new production deployment or DNS change established.

**Known problems / access required:** GitHub Actions runner scheduling or account billing/access must be inspected in the repository Actions page/settings; exact cause of pre-runner failure remains **unconfirmed**. Identify the authorized INNTIME Supabase project and verify earlier migrations and backup; apply the new migration and run isolated database tests only after that. Stripe test-mode credentials, callback/provider setup, Uber Direct, merchant catalogue parity, operational notifications, host/DNS and rollback configuration remain unresolved. Rotate any previously tracked .env credentials. Never expose secrets.

**Deployment status:** GitHub commits pushed to `main`; build on this new SHA **not verified** due to runner failures; conditional Cloudflare deploy job stayed skipped; **no production deployment confirmed**.

**Exact next actions in order:**
1. Diagnose why GitHub-hosted `ubuntu-latest` jobs fail before all steps (Actions job detail, account minutes/billing, repository Actions permissions and runner availability). Once corrected, rerun `bun install --frozen-lockfile`, `bun test tests/`, `bun run build`, and `bunx tsc --noEmit` via the existing workflow.
2. On a **verified isolated INNTIME Supabase test project only**, apply all migrations including `20261015122100_stripe_webhook_atomic_claim.sql` and run `psql -v ON_ERROR_STOP=1 -f supabase/tests/stripe_webhook_claim.sql`. Investigate any SQL failure; audit RPC grants and RLS.
3. Exercise signed Stripe success/failure/duplicate/out-of-order/retry/refund webhooks with test credentials, and confirm database transitions and one logical settlement. Never activate `INNTIME_ENABLE_LIVE_PAYMENTS` before proof.
4. Resolve legacy-store catalogue, 1-hour/scheduled delivery terms and authorized target hosting/backup; configure production secrets, then deploy and verify `/api/public/health` returns the exact release SHA. Do not replace the existing public site before parity and recovery are validated.
5. Update this handoff and worklog with the next *actually tested* SHA and health evidence; preserve all prior changes.

---

## Read first

`AGENTS.md`, `WORKLOG.md`, `docs/PROJECT_STATUS.md`, `docs/TASK_QUEUE.md`, `docs/DEPLOYMENT.md`, `docs/DECISIONS.md`, `docs/INNTIME_DEPLOYMENT.md`. Inspect open PRs, recent commits and Actions runs before acting.

## Last completed task

Hardened Stripe webhook handling in `src/routes/api/public/webhooks/stripe.ts`, extracted signature and payment-intent validation to `src/lib/stripe-webhook-security.ts`, added Bun regression tests and CI test step, and fixed a race where the same delivery quote could be claimed by two simultaneous checkout requests. Removed unused unsafe order and duplicate PaymentIntent endpoints, reconciled Stripe refunds/disputes against the original payment record, added `/api/public/health` with the release SHA, assigned Worker name `inntime-ca`, and added all required continuity documents. All source changes are pushed to `main`.

## Currently in progress

**Verified earlier CI:** run `38623051514` success for commit `42f1014d` (15 Bun tests, Vite build, strict TypeScript typecheck and artifacts). Run `38623664499` success for commit `ad01e13f` (vendor authorization guard, before the newest test addition). The **new vendor-authorization test** was added in code commit `bc1fc3b`; run `38623758960` completed **success** with all 19 tests, build, TypeScript typecheck and artifact upload. Subsequent changes are documentation only; verify newer HEAD workflows. Cloudflare deploy remains skipped/disabled.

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

## New independent vendor authorization task (same session)

- **Last code task:** Ensure a customer with legitimate access to an order cannot act as a pâtissier or dispatch a courier.
- **Server changes:** `src/lib/delivery.functions.ts` now checks verified bakery ownership or a platform admin role before `vendorListOrders`, `vendorUpdateOrder`, and `createDelivery`. Authorization happens before any Supabase service-role mutation or Uber API call.
- **Reusable decision:** `src/lib/vendor-authorization.ts` exposes a fail-closed, testable decision. `tests/vendor-authorization.test.ts` covers owner, unrelated merchant, customer and admin behavior.
- **Test state:** all **19 Bun regression tests**, build and strict TypeScript check passed on workflow **38623758960**, SHA **bc1fc3b49953ce1387bedd34a5fe37ff13c718bc**.
- **Limitations:** real Supabase RLS/permissions and a real vendor/account pair have not been tested; the Supabase project linked to INNTIME remains unidentified. No live courier dispatch was executed.

## Verification actually performed

- Verified GitHub repo write permission and branch `main`; no open issues or PRs found.
- Reviewed last development log, legacy production gaps and current source implementation.
- Inspected successful GitHub Actions run `38623051514`, SHA `42f1014d`, including 15 Bun tests, Vite build, strict TypeScript typecheck and artifact upload. TypeScript initially failed because the generated route tree missed `/api/public/health`; reordered CI to build before type checking; rerun passed.
- Verified Supabase migrations permit `payment_failed -> pending_payment -> paid` and webhook event ID has a partial unique index.
- Verified current public domain still presents legacy INNTIME catalog, 1-hour delivery promises and post-checkout payment. Domain switch to GitHub implementation remains **unverified**.
- Commands wired into CI: `bun install --frozen-lockfile`, `bun test tests/stripe-webhook-security.test.ts`, `bun run build`. Running these against the newest SHA must be confirmed from Actions; do not fabricate local test results.

## Open risks / errors

- Latest code revision `bc1fc3b` including vendor authorization-unit tests passed workflow `38623758960`. Later documentation commits may require their own CI validation. No production deployment has been verified.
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

1. Open https://github.com/takatakca/cake-concierge/actions, verify the latest HEAD run (code run `38623758960` passed 19 tests, build and strict TypeScript; newer docs-only commits may have their own runs) and retrieve failure logs if needed.
2. Fix any test/type/build failure and push a new commit.
3. With the intended isolated Supabase project and Stripe test environment approved, validate a full Google login, existing-order PaymentIntent retry, signed payment success/failure/refund webhooks and correct RLS checks. Finish notification/vendor flow; update `docs/TASK_QUEUE.md` and `WORKLOG.md`.
4. Identify production host/configuration without touching the live shop; enable deployment only when correct adapter, runtime credentials, backup and parity are validated.
5. Update this handoff with the newly confirmed SHA/run/deployment evidence at the end of each session.

Do not restart the project or state 100% completion before the live cutover and payment/delivery tests succeed.

## 26 décembre 2026 — lane C4 (issue #12, PR #13)

Dépendances montées dans les plages (`bun.lock`) : avis 84 → 39, 0 critique. Local : 88 tests, build, tsc. Aucun déploiement ; aucune preuve LIVE. Prochaine action : montées majeures restantes à planifier.

## 26 décembre 2026 — lane C4 (issue #14)

PR #13 n'avait mis à jour que `bun.lock`. `package-lock.json` corrigé ici : 23 → 5 avis (élevés), 0 critique. `npm ci`, build, tsc et tests OK. PR non fusionnée ; aucun déploiement.
