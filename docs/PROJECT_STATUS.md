## 20 décembre 2026 — formats de recherche · Codex · #6

Une fiche sans variation est ignorée au lieu de bloquer la recherche. Le format demandé est comparé comme une mesure entière.

## 20 décembre 2026 — disponibilité des variations WooCommerce

L’import utilise d’abord l’état de stock de la variation, y compris son champ historique « In stock? ». La recette synthétique reproduit la disponibilité erronée et vérifie le correctif. Aucun catalogue réel n’a été importé.

## Latest verified checkpoint — 2026-12-14 08:54 EST

- PR #6 OPEN/DRAFT/UNMERGED; main ff306270; latest code/test SHA 7cc0254582e23c6b4e8da48cbcb2b6f5cd50a60a. No production release.
- Contact and bakery-partnership forms now fail closed without configured receivers: fields and buttons disabled, submit default prevented, no false success alerts, explicit not-sent status. Commit 7cc02545; static source boundary harness 13/13. Bun suite not run; no form submitted or external message sent.
- Product/bakery detail routes in a0f3edb9: stock fail-closed, managed positive quantity, explicit backorders, dynamic schema availability, keyed product page remount. Exact helper harness 18/18; no Bun/TS build/PostgreSQL.
- Latest run [49302050083](https://github.com/takatakca/cake-concierge/actions/runs/49302050083): Build 151696630487 + DB 151696630994 FAILURE, ubuntu-latest runner_id=0, empty runner/group, steps=[]; deploy skipped. [49301607503](https://github.com/takatakca/cake-concierge/actions/runs/49301607503) and earlier 49301070109/49300599683/49294057828 same pre-step runner failure. Official status shows Actions operational/no incident Dec14; root cause per job inaccessible.
- Public inntime.ca still legacy WooCommerce; health and Cake Concierge subpath not retrievable, no HTTP code/title/SHA. Drive still lacks authentic WooCommerce CSV.
- Remaining: runner, audit remaining static public routes, authentic CSV + active bakery UUID, authorized DB/host, backup/restore/rollback, commercial parity, exact-SHA approval/protected environment, public SHA and authorized commerce acceptance. NOT LIVE.

---

## Latest verified checkpoint — 2026-12-14 08:46 EST

- PR #6 OPEN/DRAFT/UNMERGED; main ff306270; code/test SHA a0f3edb9c0d95c043a1d4bff3478efc6cec674e9. No production release or public SHA verified.
- Product/bakery detail-route safety: shared public catalogue loader rejects inactive, outofstock, missing/unknown stock; managed instock requires positive safe-integer quantity; explicit onbackorder retained. Product JSON-LD reflects BackOrder/InStock/OutOfStock. Product page remounts by product ID to reset selected variant/options/message/gallery when route product changes. Bakery detail uses same loader. Commit a0f3edb9; tests/catalogue-availability.test.ts. Exact helper harness 18/18; not Bun/TS build/PostgreSQL/live DB.
- [run 49294057828](https://github.com/takatakca/cake-concierge/actions/runs/49294057828), exact SHA fdc6f3cbb8f38ff18fdb637a3ceae88ded6e462b: Build 151671582466 and DB 151671582686 both FAILURE, ubuntu-latest, runner_id=0, runner_name blank, runner_group_id=0, runner_group_name blank, steps=[]; started 13:15:42Z and completed 13:19:12Z/13:18:58Z. Deploy 151673908537 SKIPPED. Step API empty; logs 404 BlobNotFound.
- [run 49300599683](https://github.com/takatakca/cake-concierge/actions/runs/49300599683), exact code/test SHA a0f3edb9c0d95c043a1d4bff3478efc6cec674e9: DB 151691569814 and Build 151691570429 both FAILURE, ubuntu-latest, runner_id=0, runner_name blank, runner_group_id=0, runner_group_name blank, steps=[]; started 13:45:32Z, completed 13:45:38Z/13:45:40Z. Deploy 151691664103 SKIPPED. Step API empty; log retrieval 404 BlobNotFound.
- GitHub Status reports Actions operational and no Dec 14 incident; per-job runner assignment root cause remains unknown and runner administration unavailable.
- Public web check: https://inntime.ca/ still serves the legacy WooCommerce cake store and pay-after-checkout message. /api/public/health and https://takatak.ca/cake-concierge/ not retrievable; no HTTP code/title/SHA, no DNS outage inferred.
- Drive search did not locate authentic WooCommerce CSV. Existing storefront and production data remain untouched.
- Remaining gates: runner/CI, audit remaining static public routes, authentic CSV + active bakery UUID, authorized DB/host, backup/restore/rollback, commercial parity, exact-SHA approval/protected environment, public SHA and authorized commerce acceptance. NOT LIVE.

---

## Latest verified checkpoint — 2026-12-14 08:10 EST

- PR #6 OPEN/DRAFT/UNMERGED, main ff306270; code/test HEAD f35f4df806be3fef31e2a9f2422f58727d19ee02. No production release or public release SHA verified.
- Importer stock safety: strict stock status/boolean/backorder validation; unknown/missing stock fails closed; variable parent availability derives from active variations; parent-managed stock inheritance honours child flag=0; unmanaged parent quantity is not inherited as managed; managed stock with missing quantity is unavailable. Exact fetched-source mock harness passed 46/46 assertions. No full Bun, PostgreSQL or production DB execution.
- [49280381733](https://github.com/takatakca/cake-concierge/actions/runs/49280381733): raw jobs API Build 151621356460 + DB 151621357241 each completed FAILURE in ~2s, labels ubuntu-latest, runner_id=0, runner_name empty, runner_group_id=0, runner_group_name empty, steps=[]. Job logs_url null; steps endpoint []; log fetch 404 BlobNotFound. Workflow uses GitHub-hosted ubuntu-latest. GitHub Status on 2026-12-14 reports All Systems Operational and Actions operational ([status](https://www.githubstatus.com/)); no matching current public incident. Runner inventory endpoint is not allowed by the connected GitHub reader, and no runner administration action is available. Exact root cause beyond pre-step runner allocation remains unknown.
- Latest exact-code run [49293726273](https://github.com/takatakca/cake-concierge/actions/runs/49293726273) pending, jobs endpoint total_count=0 at last check. Older pending runs were cancelled/superseded by newer branch commits before jobs; not test failures.
- Public web crawl today at https://inntime.ca/ still shows WooCommerce cakes/catalogue and legacy checkout terms. /api/public/health and takatak.ca/cake-concierge/ inaccessible; curl exit 6 in this environment, no HTTP code/title/SHA. GitHub Status reports all systems operational; no current global Actions incident.
- Drive search did not locate authentic WooCommerce export. Existing public store and production data remain untouched.
- Release gates: authentic CSV + active bakery UUID; authorized DB/host; backup/restore/rollback; commercial parity; exact-SHA owner approval and protected production environment; public SHA + authorized real commerce acceptance. NOT LIVE.

---

## Latest verified checkpoint — 2026-12-14 08:03 EST

- PR #6 remains OPEN/DRAFT/UNMERGED; main ff306270; current code/test HEAD f2676a6ffe73bdc7f5a43071913ca02f579e1fef. No production release or live SHA is certified.
- Importer hardening on PR branch: strict stock-state/boolean/backorder validation; missing stock state fails closed; variable parent activation depends on published parent and active variations; variation stock fields inherit parent-managed stock only when blank. Tests added to tests/woocommerce-importer.test.ts. Exact fetched-source mock harness passed 35/35 assertions. No full Bun, PostgreSQL or live DB execution.
- CI: run 49280381733 confirms Build and Database jobs each runner_id=0, blank runner/group, ubuntu-latest, steps=[], failure within ~2 seconds; deploy skipped. Job logs_url null, step API empty, logs download 404 BlobNotFound. This is pre-step runner assignment/hosted runner orchestration failure, not an observed source test failure; underlying platform cause inaccessible. Latest exact-head run 49292478934 pending, no jobs returned yet.
- Public: current web crawl of https://inntime.ca/ still displays WooCommerce cakes/catalogue and legacy payment-after-checkout promise. /api/public/health and takatak.ca/cake-concierge/ inaccessible from web reader; curl resolver returns exit 6 from this execution environment. No HTTP code, title or SHA. No claim of public DNS outage.
- Drive searches still did not identify an authentic WooCommerce CSV. Existing store and production data remain untouched.
- Release gates remain: authentic CSV + active bakery UUID; authorized DB/host; verified backup/restore/rollback; commercial parity; exact-SHA owner approval + protected production environment; public health SHA and authorized real commerce acceptance. NOT LIVE.

---

## Latest continuation — 2026-12-13 18:18 EST\n\n- PR [#6](https://github.com/takatakca/cake-concierge/pull/6) remains OPEN/DRAFT/unmerged. Branch `codex/woocommerce-postgres-catalog-20261208`; latest source-code HEAD `49041017fac9278b25e44e51550051e0a8fadfdd` (the subsequent notes commit will be documentation-only). No reset, merge or production deployment.\n- Public EN/ES localization now covers the home hero/search/need shortcuts, tracking copy, guides teaser, category and product rails' static copy, custom-cake/partner/trust sections, bakery directory empty states, footer, catalogue controls/filters, FAQ, how-it-works, delivery zones, about, guide index and all four guide articles. Names, descriptions, city/area values and other live product/bakery data remain dynamic source data; search/filter values were not rewritten.\n- Shared translation dictionary: **353 keys, 353 unique / 0 duplicates**. Static direct-call audit over changed TSX pages found no missing dictionary keys. Ten translation regression test blocks are present. Static assertions do not replace the full build/test run.\n- Workflow for exact source SHA `49041017fac9278b25e44e51550051e0a8fadfdd`: run [49178040406](https://github.com/takatakca/cake-concierge/actions/runs/49178040406) completed FAILURE. The immediately preceding current-branch runs [49177280109](https://github.com/takatakca/cake-concierge/actions/runs/49177280109) and [49177508249](https://github.com/takatakca/cake-concierge/actions/runs/49177508249) showed Build and Database jobs ending before any step with `runner_id=0`, `steps=0`; Cloudflare deploy was SKIPPED. Runner unavailability is the repeated observed CI blocker; no source-level test failure is established. Current HEAD is not CI-certified.\n- Release status: **NOT LIVE**. No production deploy, migration/write, real catalogue import, DNS change, payment, checkout, order, courier, email or public release-SHA proof. Required operator gates remain: authentic WooCommerce export and active bakery UUID; authorized production DB/host/runtime; independently restorable backup + restore rehearsal + rollback; verified product/variant/stock/price/tax/delivery/payment-policy parity; protected production environment and explicit exact-SHA owner approval; post-deploy HTTPS health SHA proof. Keep issue #5 open.\n- Google Drive remains `DISABLED_BY_ADMIN` / `NOT_AVAILABLE` / `installed=false`; no Drive tools are available, so no Drive notes could be read or written. Separate requested repo `mwb-resto/miel-aissa` remains GitHub 404 for authenticated `takatakca`; do not substitute `takatakca/MIELAISSA.CA`.\n- Public live checks: `mielaissa.ca` continues to show its static moved notice rather than a restored store; `inntime.ca/` and `inntime.ca/api/public/health` could not be retrieved in current verification, and there is no verified deployed SHA.\n- No external email/message, purchase, paid test, payment, order, courier booking, signature, DNS/secret change, production data operation, merge, deployment or reset was performed.\n\n---\n\n## Current continuation — 2026-12-13 18:13 EST\n\n- Repository/PR: `takatakca/cake-concierge`, PR [#6](https://github.com/takatakca/cake-concierge/pull/6), branch `codex/woocommerce-postgres-catalog-20261208`. Live GitHub metadata: OPEN, DRAFT, not merged, mergeable; base `ff30627028da0e38e1734c53cef651c955947953`; exact source HEAD `5d21b8a16dc8a4d4dd9a14065af0c8ac9c4a23c1`. No reset, merge or deploy.\n- Public UI localization committed on this branch: homepage hero, postal-code entry copy, home-search heading/chips, need shortcuts, tracking lookup, guides, category rail, custom-cake steps, partner pitch, trust strip, bakery empty-state labels, footer and catalogue filters. Dynamic product, category and bakery data remains source data; search/filter parameter values were not rewritten.\n- Regression coverage has 8 translation test blocks. Shared dictionary: **270 keys, 270 unique / 0 duplicates**. Static audit across touched TSX components: no missing direct `t()/translate()` calls and no missing entries in checked static arrays (need tiles, footer, guides, occasions, vendor points). Static verification only; the new tests/build are not certified because Actions never assigned a runner.\n- Exact latest-head workflow [49177280109](https://github.com/takatakca/cake-concierge/actions/runs/49177280109), attempt 2, for `5d21b8a16dc8a4d4dd9a14065af0c8ac9c4a23c1`: Build job `151281928043` and Database job `151281927696` both completed FAILURE before starting a step (`runner_id=0`, `steps=0`, about 2–3 seconds; no logs). Cloudflare deploy job `151281942766` is SKIPPED. This is a runner/Actions availability failure, not evidence of failed test assertions. Targeted rerun reproduced it.\n- Earlier run [48859650551](https://github.com/takatakca/cake-concierge/actions/runs/48859650551) is SUCCESS only for older source `5bb92f0e839a7743b7d260b138898a920f391312` (54 tests); it does **not** validate the current localization commits. Do not mark current HEAD green.\n- Release remains NOT LIVE: no deploy, production migration/write, data import, DNS update, public release-SHA proof, payment, order, courier dispatch or customer email. Owner gates remain: authentic WooCommerce export and active bakery UUID; authorized production database and hosting/runtime; independent restorable backup, restore rehearsal and rollback; actual product/variant/stock/price/tax/delivery/payment-policy parity; exact-SHA owner approval, protected environment and post-deploy public health SHA proof. Keep issue #5 open and PR #6 draft.\n- Google Drive reports `DISABLED_BY_ADMIN`, `NOT_AVAILABLE`, `installed=false`; no Drive tools are exposed, so no Drive notes were read/written. Separately, requested repo `mwb-resto/miel-aissa` returns GitHub 404 for authenticated `takatakca`; do not substitute `takatakca/MIELAISSA.CA`.\n- External observations: `mielaissa.ca` serves the static moved notice, not a restored store. `inntime.ca/` and `inntime.ca/api/public/health` were inaccessible to current web verification; no public SHA for this repository is verified.\n- No customer email/message, purchase, paid test, payment, order, courier booking, signature, DNS change, secret edit, production data operation or reset was performed.\n\n---\n\n## Contrôle CI — 2026-12-13 11:14 EST

- Run exact source [48859650551](https://github.com/takatakca/cake-concierge/actions/runs/48859650551) pour `5bb92f0e839a7743b7d260b138898a920f391312` : `completed / success`.
- Build job `150248341141` : SUCCESS. Bun tests **54 pass / 0 fail**, LIVE catalogue source audit, Vite/Nitro build, TypeScript, built Worker/customer pages, mobile checks 320px et 390px et artefact upload tous réussis. Le log contient deux refus curl initiaux sur 127.0.0.1:8787, suivis du message `Built Worker verified: release SHA, catalogue, empty cart, services and pricing.` et des deux validations mobiles réussies.
- Database job `150248340454` : SUCCESS. Migrations Supabase jetables, webhook leases, visibilité des commandes, checkout atomique, isolation tenant et tests importeur sur PostgreSQL jetable réussis. Aucun import de catalogue réel ni écriture de production.
- Déploiement Cloudflare `150250643758` : SKIPPED. Aucun déploiement, aucune migration de production, aucune preuve LIVE.
- Artefact `inntime-build` : ID `16562033374`, 1 619 803 octets, SHA-256 `e259c2373032aa795a4b1cb9f4598ecbde8af1b807bc920c04f26a0c89bef269`.
- La PR #6 reste OPEN / DRAFT / non fusionnée / mergeable (métadonnées GitHub vérifiées). SHA applicatif testé : `5bb92f0e839a7743b7d260b138898a920f391312`. Les mises à jour de continuité postérieures à ce SHA ne concernent que `WORKLOG.md`, `docs/AGENT_HANDOFF.md`, `docs/DEPLOYMENT.md`, `docs/PROJECT_STATUS.md` et `docs/TASK_QUEUE.md`; aucune modification applicative postérieure au code testé n'a été observée. Le HEAD documentaire exact est volontairement laissé aux métadonnées PR en direct afin que les mises à jour des notes ne rendent pas ce champ obsolète.

**Toujours non-LIVE :** export WooCommerce authentique + UUID de boulangerie active absents; DB/host/runtime de production et backup/restauration/rollback non vérifiés; rapprochement catalogue/prix/taxes/livraison/politique de paiement manquant; approbation exacte de release, acceptation Stripe/Uber/SMTP et preuve SHA publique absentes. Garder la PR en brouillon et l'issue #5 ouverte.

---

## 2026-12-11 — Cart/Devis FR/EN/ES localization (CI pending)

- Continued on PR #6 without reset or a new branch. Source/test head at this checkpoint: `5bb92f0e839a7743b7d260b138898a920f391312`. Relative to the previous CI-tested source head `0d284360f45f67be350d348c0b1df8b7444c15fc`, the subsequent source changes localize Cart and the disabled custom quote page using the shared translation helper; quantity controls now have accessible labels; one translation regression test covers English and Spanish.
- [Actions run 48859650551](https://github.com/takatakca/cake-concierge/actions/runs/48859650551) was pending at readback, with no jobs yet returned. Do not claim this source head green until Build and Database jobs finish. Previous [run 48674239289](https://github.com/takatakca/cake-concierge/actions/runs/48674239289) SUCCESS applies only to source `0d284360...`, not these new changes.
- PR #6 description was refreshed to distinguish the prior green source from current pending changes. PR remains open, draft and mergeable. No merge or workflow dispatch.
- The Devis form is still disabled; no quote, personal data, email or external message is submitted. This work changes only the user-facing language strings and aria labels.
- Google Drive is still blocked by admin policy (`google-drive`: `DISABLED_BY_ADMIN`, `NOT_AVAILABLE`); there are no Drive tools in the available connector inventory. No Drive write is claimed. The PR/Worklog/continuity notes are the signed GitHub audit trail for this continuation.
- No deployment, production DB access/write, migration, DNS, payment, purchase, real order, courier booking, secret edit, logout, deletion or reset.

**Signed — ChatGPT GPT-6.**

## 2026-12-11 — Exact-head CI verified; remaining LIVE blockers reconciled

- Repository: `takatakca/cake-concierge`; private repository direct access confirmed. Draft PR [#6](https://github.com/takatakca/cake-concierge/pull/6) remains open and mergeable. CI-verified application-source head: `0d284360f45f67be350d348c0b1df8b7444c15fc`; subsequent documentation-only commits do not change that tested application tree; base `ff30627028da0e38e1734c53cef651c955947953`; comparison: 82 commits ahead / 0 behind. No open inline review threads were returned.
- Exact-head GitHub Actions [run 48674239289](https://github.com/takatakca/cake-concierge/actions/runs/48674239289) completed **SUCCESS** on `0d284360f45f67be350d348c0b1df8b7444c15fc`:
  - Build job 149610788390: locked Bun install, **53 tests passed**, read-only source audit reported no preview-catalog imports in public routes/components, Vite/Nitro build, TypeScript, built Worker/page smoke, mobile language/help checks at 320px and 390px, and build artifact upload all succeeded.
  - Database job 149610787932: isolated Supabase migrations, webhook leases, order visibility, atomic checkout, tenant isolation and WooCommerce importer verification against disposable PostgreSQL all succeeded. The importer used a three-row test fixture; dry-run confirmed zero writes and repeatable import was verified only in the disposable database. This is not a production catalogue import.
  - Cloudflare deploy job 149612830102 was **SKIPPED** by the manual/owner-only release guard, as intended.
  - Artifact `inntime-build`, ID `16467669610`, 1,617,621 bytes, SHA-256 `db13cd5c5bd69cf766bd6e664d246ed1097d4eb734a9c8dbfb26568dd08aa830`, created 2026-12-10 23:46 UTC; expires 2026-12-17 23:46 UTC.
- The Chrome profile cleanup repair `dc7f0675ef1d70417dc15c89c33a65c36dc5f602` is included in the CI-tested tree. It retries transient recursive removal failures. The previous ENOTEMPTY failure is resolved on the exact final PR head.
- **Not production deployed:** the PR remains draft/unmerged. The deploy job was skipped and no public SHA-matching Worker release or production DB acceptance is proven. Green CI and disposable Postgres are not live acceptance.
- Current project tree contains a FR/EN/ES selector with browser-language fallback and persistence, a privacy/settings opt-in control, a mobile help/AssistanceMenu component and a three-language privacy page. The tests verify Spanish persistence and no mobile overlap at 320/390px. Translation is partial (122 explicit string mappings; untranslated labels fall back to French); mark it as a foundation, not full trilingual coverage.
- Loi 25/privacy UX is partial: access/correction/deletion/withdrawal rights and optional-storage withdrawal are described, but the contact address is conditional on `VITE_INNTIME_PRIVACY_EMAIL`; UI explicitly says it is pending if not configured. Legal review/contact publication and full compliance are not certified.
- No discount-registration popup was found. The custom-cake quote form is deliberately disabled and truthfully says no request was sent. SMTP/customer/vendor notifications, time slots, corporate/repeat orders and gift cards remain incomplete.
- Targeted Gmail searches on 2026-12-11 found no authentic WooCommerce CSV attachment or active bakery UUID. No CSV import or production migration was performed.
- Google Drive connector discovery returned `google-drive` as `DISABLED_BY_ADMIN` / `NOT_AVAILABLE`; this session could not modify Drive. The connected-browser tab reader also lacked an originating browser context. Do not claim Drive was updated in this continuation. The previous 2026-12-08 Drive decision citation remains recorded in `docs/DOMAIN_CONFLICT.md`.
- Live verification attempt on 2026-12-11: the web fetch could not retrieve `inntime.ca` endpoints, and this runtime's DNS lookup returned `Could not resolve host` (an execution-environment limitation, not proof of public DNS failure). The previous 2026-12-10 read-only check recorded the legacy WooCommerce shop; the search index still carries a last-month page result showing its old one-hour/Québec-wide delivery, late-hours, tracking, post-checkout payment and price/promotion claims. A fresh public release SHA is not verified.
- Competitor check refreshed 2026-12-11 against Les Glaceurs' FAQ and product page; see `docs/COMPETITOR_REVIEW_2026-12-11.md`.
- No email was sent or modified. No purchase, payment, refund, real order, courier dispatch, customer/vendor message, secret change, production DB write, DNS change, deployment, deletion, logout or reset occurred.
- Classification: **source / isolated-CI complete for PR #6; project is not 100% LIVE**. Exact owner blockers and next actions are in `docs/TASK_QUEUE.md` and `docs/AGENT_HANDOFF.md`.



## 2026-12-10 — CI repair verified; final documentation-head run pending

- Active work remains on draft PR [#6](https://github.com/takatakca/cake-concierge/pull/6), branch `codex/woocommerce-postgres-catalog-20261208`. Current branch HEAD at this note update: `8f24e130ea0031711b56a62d09eb17e826117829`; the most recent compare before docs updates showed 77 commits ahead of main and 0 behind.
- Exact code-fix workflow [48673485153](https://github.com/takatakca/cake-concierge/actions/runs/48673485153) on `dc7f0675ef1d70417dc15c89c33a65c36dc5f602` completed successfully: Build application **success**, Database migrations/webhook leases/tenant isolation **success**, Cloudflare deployment **skipped** as intended. The build's route verification and 320px/390px mobile language/help assertions passed; the Chromium profile cleanup retry removed the prior `ENOTEMPTY` failure.
- The subsequent status, queue, deployment, decision, domain and competitor documentation commits are documentation-only. GitHub queued exact-head PR run [48673938862](https://github.com/takatakca/cake-concierge/actions/runs/48673938862) for head `8f24e130...`; it was queued at last read. Verify the newest exact-head run after these final continuity updates before calling the current PR head CI-green.
- Previous run [48665227783](https://github.com/takatakca/cake-concierge/actions/runs/48665227783) failed only during Chromium temporary-profile cleanup after the Worker and mobile assertions had passed; the fix is the bounded recursive `rm` retry in `scripts/verify-mobile-storefront.mjs`.
- Read-only LIVE check on 2026-12-10 still shows the existing WooCommerce cake store at `https://inntime.ca/`, not this repo's Worker. The page advertises one-hour / Québec-wide delivery, late service until 3 a.m., tracking, payment after checkout, a $69.95 minimum and a $1.95 booking fee; generic placeholder marketing text is visible. No cart/checkout/purchase interaction was made.
- Les Glaceurs competitor review is now in `docs/COMPETITOR_REVIEW_2026-12-10.md`, with current product/FAQ evidence and links. No prices/features were invented or copied into the application.
- Owner's 2026-12-08 recorded choice of Cake Concierge as intended app for `inntime.ca` is reflected in `docs/DOMAIN_CONFLICT.md`; this is not DNS/cutover authorization. No matching Worker SHA was verified at the public host.
- Remaining blockers: authentic WooCommerce CSV and active bakery UUID; authorized production Postgres/Supabase project and Coolify/Cloudflare host/runtime; current hosting owner; verified restorable backup and rollback; real catalog/pricing/delivery/business promise parity; protected exact-SHA release. Real payment, courier, SMS/email and order acceptance were not done and are prohibited for this session. No production DB, secret, payment, courier, external message, DNS or deployment action occurred.
- Classification remains **development/integration — not LIVE from this repository**. PR #6 remains draft/unmerged.

## 2026-12-10 — CI cleanup repair and read-only production/competitor check

- Active work continues on draft PR [#6](https://github.com/takatakca/cake-concierge/pull/6), branch `codex/woocommerce-postgres-catalog-20261208`. Exact latest branch source at this checkpoint: `dc7f0675ef1d70417dc15c89c33a65c36dc5f602`; PR is open/draft, mergeable, 77 commits ahead of main and 0 behind at the last compare read.
- Previous exact-head Actions run [48665227783](https://github.com/takatakca/cake-concierge/actions/runs/48665227783) on `79548ae951fe7dfe8ac35a9aadeac670f423b76e`: dependency install, security tests, read-only parity audit, Vite/Nitro build, TypeScript and isolated PostgreSQL database job succeeded. Built Worker routes (/api/public/health, /cakes, /cart, /services, /pricing) returned 200 locally; the mobile language/help assertions passed at 320px and 390px. The job then failed only while deleting Chromium's temporary profile: Node `ENOTEMPTY` on `Cache/Cache_Data`.
- Narrow fix: `scripts/verify-mobile-storefront.mjs` now retries recursive removal (`maxRetries: 10`, `retryDelay: 250`) after browser exit. Commit `dc7f0675...` triggered exact-head PR run [48673485153](https://github.com/takatakca/cake-concierge/actions/runs/48673485153); it was **in progress** at the last check. Do not call the new SHA fully CI-green until every required job completes successfully.
- Read-only LIVE check on 2026-12-10: `https://inntime.ca/` still serves the legacy WooCommerce cake storefront, not this repository's Worker. The public page advertises 1-hour delivery throughout Québec, service until 3 a.m., GPS tracking, payment after checkout, a $69.95 minimum and $1.95 booking fee. It also contains generic placeholder marketing copy. No purchase or cart/checkout action was made. The public release endpoint and proposed `/services` and `/pricing` URLs were not independently retrievable in this check; previous project handoff records HTTP 404 for the release endpoint and those routes.
- Refreshed competitor review: Les Glaceurs' current FAQ/product pages advertise size/portion selections, cake and filling flavour choices, selected 24-hour items, custom work with up to five days' preparation (recommendation to order a week ahead), and Montréal Island/North/South Shore delivery. See `docs/COMPETITOR_REVIEW_2026-12-10.md`.
- Owner's 2026-12-08 choice of Cake Concierge as the intended `inntime.ca` project is recorded in the branch's `docs/DOMAIN_CONFLICT.md`; this is **not** authorization for DNS cutover or deployment. The current WooCommerce site, host and rollback target must remain protected.
- Still blocked: authentic WooCommerce CSV export and existing active bakery UUID; authorized production PostgreSQL project/credentials and Coolify host/runtime; verified backup and restore/rollback; real catalogue and legacy business-rule parity; final SHA-matched public health verification. Stripe/Uber, customer/vendor notifications and real-order tests were not run. No production DB, secrets, payments, courier, customer messages, DNS or deployment were touched.
- Classification remains **development/integration — not LIVE from this repository**. PR #6 stays draft and unmerged.

## 2026-12-08 — PostgreSQL catalogue read path and import foundation (PR #6, draft)

**Current branch:** `codex/woocommerce-postgres-catalog-20261208`; latest head verified at `23f0fe3feb70c0ab300e0669e52fda21c8551260`. Base `main` at PR creation: `63c998b0c26d1e5d883d29de39f5b599e2112acf`. No changes have been merged to main and no production deployment has occurred.

**Implemented in the branch:** a server-only, RLS-scoped PostgreSQL catalogue read model; homepage categories/product rails, /cakes listing, product detail, bakery directory/detail, search, recommendations, quick view, authenticated favorites, order reorder and admin image list now consume the database catalog rather than `@/data/mock`. Browser cart summaries no longer invent tax, service or delivery amounts; final amounts remain server-calculated. Checkout add-on IDs/prices are validated and recalculated from `product_option_groups` / `product_options`. The admin checkout-test route was removed from the production route tree.

**Import foundation:** additive migration `20261208000100_woocommerce_catalog_foundation.sql` adds WooCommerce source IDs, stock and variant fields, product option groups and user-owned favorites with RLS. Added a strict CSV parser and idempotent PostgreSQL importer; default is dry-run, `--commit` is required to write. It never creates fictional bakeries, fails on unsupported product types or missing variation parents, and imports only values present in the source CSV. Standard WooCommerce attributes are retained as variation data; they are not guessed to be add-ons.

**Verification boundary:** CI run [47995218585](https://github.com/takatakca/cake-concierge/actions/runs/47995218585) passed build, security tests, typecheck, built Worker verification and isolated database tests on earlier PR head `235c2626a7e2c7c0c2340d97864dfb16fa93701d`. The current branch head `23f0fe3...` has no attached CI run in the latest GitHub readback; later UI and importer-test changes are therefore **not yet CI-verified**. PR #6 remains draft and GitHub currently reports mergeable=false; compare reports 57 commits ahead and 0 behind, so re-check mergeability after current CI.

**Still blocked / not claimed:** no authentic WooCommerce CSV or active bakery UUID was found in the project Drive notes; no actual catalogue import was executed. No production INNTIME database access, hosting backup/restore proof, SMTP credentials/notification acceptance, Stripe/Uber live acceptance, public app SHA, DNS cutover or real order acceptance. The new branch's schema migration is still written for the existing Supabase/PostgreSQL integration; self-hosted Coolify database migration/connection is not certified. No new /services or /pricing source routes were found in the repository search, and the public hostname remains the legacy WooCommerce storefront.

**Other open product requirements:** add-on choices require explicit source data (no guessing from variation attributes); custom-cake quote submission/merchant notification is not connected (the page no longer fakes a successful send); delivery time-slot booking, corporate/repeat orders, gift cards and competitor parity remain incomplete. Matt's 2026-12-06 23:52 requirements for FR/EN/ES selector, registration discount popup, mobile-safe help bubble and Loi 25 consent/rights UX remain to be implemented and verified.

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

# INNTIME.CA — Project status

## 2026-12-21 — PR #7 CSV correction

- PR #7 CSV parser hardening: Node-adapted parser tests 7/7, old 6/7. Hosted CI and production SHA not verified; deployment remains NO-GO.

## 2026-12-06 — Live source validation readback

- Actions run `47614252612` built source `5fb42f64...`: Bun tests, non-blocking LIVE catalogue audit, Vite build, TypeScript and Worker verification **succeeded** in the build job; isolated Supabase DB job was still running at readback. The newer parity scanner `e1c71c8d...` had not yet completed CI. Do not call this latest head fully green until its own jobs succeed.
- LIVE domain remains WooCommerce; no authorized external operation or deployment took place. The two-repo domain conflict is unresolved.

## 2026-12-06 — Current LIVE verification and source work

- Current private repo `takatakca/cake-concierge` main after PR #4 merge, code source through `5fb42f64fd7a6f807a09356bf06b4a2c931b046f` plus this documentation change. Last **confirmed green before this session's edits**: Actions `47590472394` (build/typecheck, Worker smoke verification and isolated Supabase checks). The follow-up Actions run for new source was pending at last inspection; do not claim it green until verified.
- Read-only public website check on 2026-12-06: `https://inntime.ca/` continues to advertise WooCommerce cake delivery including 1-hour delivery, province-wide service and post-order payment. The repository application's versioned health endpoint was not verified on this hostname. No transactions were performed.
- **Critical conflicting source of truth:** separate public repo `takatakca/INNTIME.CA` represents **Pizza Inntime** on this *same domain* and has open PR #2. Connected Drive master coordination file identifies the restaurant project separately from `cake-concierge`. See `docs/DOMAIN_CONFLICT.md`; no production cutover until Matt decides.
- Default production runtime no longer creates synthetic Uber quotes/shipments; explicit `INNTIME_ALLOW_SIMULATED_FULFILLMENT=true` works ONLY with `NODE_ENV=development|test`. Demo catalog seeding is also rejected in production even if its old flag was accidentally set.
- Removed unused, separately exposed Uber quote server endpoint. The concierge no longer advertises static mock products as real; it reads active products/branches from the tenant's Supabase database and fails closed when unavailable. Product suggestion links remain disabled until product pages migrate away from static preview data.
- Cloudflare deploy **cannot be triggered by push** anymore; manual workflow dispatch must supply Matt-approved exact commit SHA and approval reference, plus owner-reviewed repository vars `INNTIME_OWNER_APPROVED_RELEASE_SHA`, `INNTIME_DOMAIN_OWNER_DECISION=cake-concierge` and target/HTTPS health settings. The deploy job also fails if critical public commerce routes still import preview inventory.
- **No purchase, external communication, courier call, refund, live credentials change, DNS edit or production deployment made this session.** Isolated CI is NOT a substitute for the LIVE release proof.


## 2026-12-05 — Release candidate and public domain

[PR #4](https://github.com/takatakca/cake-concierge/pull/4) adds transactional pricing persistence, bakery staff order visibility, DB tests and built Worker smoke checks. The legacy WooCommerce storefront accepted a Strawberry Shortcake into a guest cart. Its release-fingerprint URL returned 404. Production checkout, payment and courier acceptance for this application remain open in [issue #5](https://github.com/takatakca/cake-concierge/issues/5).

## Current verification — 2026-12-05

**Hosted verification:** [run 47489624967](https://github.com/takatakca/cake-concierge/actions/runs/47489624967) completed successfully at 2026-12-05 06:35 UTC on workflow source `4021d00c62ee39e5bf90f37f3e5c93fce6833837`: locked install, security tests, build, strict typecheck and artifact upload all ran successfully on a real hosted runner; Cloudflare deployment was skipped. The `inntime-build` artifact is actually present: ID `15919662819`, 3,510,256 bytes, SHA-256 `301883530a84abd03d83d29c3f65c05bf8818bdbd5e2518b9eaa27faa9c71cc1`. Verify the subsequent documentation head's checks before merge.

The fresh initial run exposed an empty-artifact warning because `.output/` is hidden. The workflow now includes hidden files only under the existing `dist/` and `.output/` build paths and treats missing output as an error. The generated local bundle contained 214 files and no dotenv files or nested dotfiles; no application source or credentials were added to the artifact scope.

PR [#3](https://github.com/takatakca/cake-concierge/pull/3), workflow source `4021d00c62ee39e5bf90f37f3e5c93fce6833837`, adds pre-merge verification with deployment explicitly excluded for PRs. The complete checkout now passes the locked Bun install, 33/33 security tests, Vite/Cloudflare build and strict TypeScript checking locally. The October runner failures below are historical; a rerun of the October 16 job was refused solely because the run is older than one month. Current hosted evidence belongs to the exact PR head, not that old attempt.

The application and lockfiles are unchanged. The refund, courier and payment guards now have current local source validation, while database/RLS and actual Stripe/Uber end-to-end behavior remain unverified. No new production deployment or commercial activation is asserted. The release remains **development / integration** until the approved environment, business parity and actual release proof are complete.

Updated 2026-10-15. Authoritative code: `takatakca/cake-concierge`, default branch `main`.
Prior handover: `WORKLOG.md`, `docs/INNTIME_DEPLOYMENT.md`. Check newer commits before proceeding.

## Verified in GitHub

- React 19 / TanStack Start / Vite 7 / TypeScript storefront with catalogue, cart, product detail and tracking pages.
- Supabase clients, migrations, authenticated customer routes, vendor and operations dashboards.
- Checkout recomputes prices server-side and provisions Stripe PaymentIntents; Stripe Payment Element is integrated in UI but needs configured keys and end-to-end testing.
- Customers can resume the original unpaid or declined payment directly from their authenticated order page. The server verifies ownership, immutable amount/currency, Stripe metadata and PaymentIntent ID before issuing the secret; no duplicated order is created.
- Login and signup now start standard Supabase Google OAuth authorization (no Lovable cloud-auth broker); actual Google provider configuration and redirect URL allowlisting must be verified in the selected Supabase project. Legacy Lovable Vite configuration remains until replaced without regressions.
- New live-charge gate blocks production keys without `INNTIME_ENABLE_LIVE_PAYMENTS=true` and a real (non-demo) courier quote; quote/order association is also verified on resumed orders. Automated unit tests were added to CI.
- Uber Direct quote and delivery lifecycle code exists. Configuration and real courier execution are NOT verified.
- Webhook signature, timestamp, event audit, amount/currency/order/intent binding have been hardened; refund/dispute events resolve the original payment rather than trusting missing metadata. A 2026-10-15 migration adds a service-role-only **atomic webhook lease claim** and ownership-token checks on completion; the isolated-database SQL regression is committed but has not been executed on an INNTIME database.
- Vendor order actions, vendor order lists, and direct courier dispatch now require **bakery ownership or platform admin** at the server entrypoint. Being allowed to view an order as its customer is not sufficient to prepare the order or create a courier request. An additional regression suite tests the authorization decision; full RLS/tenant integration testing remains necessary.
- Removed unused unsafe server functions `src/lib/orders.functions.ts` (client-supplied prices) and `src/lib/stripe.functions.ts` (duplicate non-idempotent PaymentIntent path). Checkout uses `prepareCheckout` as the sole payment preparation path.
- **Last verified CI before this session:** workflow `38624173521` / SHA `d764124ec01acfe03d1d9e81c5e3c71fa755479f`: tests, build and strict TypeScript succeeded. The new 2026-10-15 webhook changes are **not CI-verified**: recent GitHub Actions failures have no executed steps, zero assigned runner and unavailable job logs. Do not mistake these for compilation errors or successful tests.
- `.env` removed from branch history HEAD; secret rotation remains necessary because historical versions may contain credentials.
- `.github/workflows/inntime.yml` builds with Bun on push; Cloudflare deploy is conditional on explicitly configured target and credentials and now requires a SHA-matching HTTPS health check. The currently running workflows are failing before runner startup, so this new gate itself has **not been validated** in a GitHub Actions execution.
- Prior to this session: workflow run 38611386943 passed on SHA `1471094f`. New security changes are undergoing CI verification.

## Latest checkout integrity work (2026-10-15)

- `prepareCheckout` checks Stripe PaymentIntent amount, currency, ID and order metadata against the server-calculated order before returning a payment secret.
- Server-side `service_role` writes link the intent to the exact authenticated customer's pending order, fail closed on persistence errors, and never overwrite another intent.
- Payment row insertion/upsert is checked against original order ID, amount and currency; replays do not downgrade already processed payments.
- `resumeOrderPayment` uses a status-scoped privileged update after checking customer ownership with RLS, verifies stored payment records, and avoids exposing another order's payment secret.
- `prepareCheckout` idempotent lookup is scoped to `user_id`; errors in the lookup no longer silently create another order.
- Pure `src/lib/payment-record-integrity.ts` and four added Bun tests cover missing records and mismatched order/price/currency.
- **No CI or end-to-end validation confirmed for these changes.** Last successful workflow on prior SHA was `38624173521`; recent build jobs fail before runner startup (`runner_id=0`, empty steps and unavailable logs). A new `f419d614` run was queued at the last check.

## Merchant security updates (2026-10-16)

- Vendor courier-status actions are now **test-mode-only**, on both the authenticated server endpoint and customer-visible vendor dashboard. Real Uber Direct events cannot be fabricated by merchant clicks.
- Order-state transitions now carry a database compare-and-set predicate (`status` must still be the one read before the update), avoiding stale-tab overwrites.
- `bakery_staff` assignments are validated server-side with the authenticated session and `bakery_id`, preserving legitimate staff operations while disallowing other tenants or customers. The staff record must be RLS-visible for that user.
- Rejecting an already-paid order is **fail-closed** until a real Stripe refund + reconciliation flow is implemented. The backend checks both paid_at and known paid order statuses. Vendor preparation and delivery actions require webhook-confirmed `paid_at`. The vendor UI does not offer a paid-order rejection action and directs operators to support.
- Added `src/lib/vendor-delivery-policy.ts`, `tests/vendor-delivery-policy.test.ts`; extended vendor authorization tests for verified staff membership. **These tests are committed but NOT validated in CI:** GitHub-hosted runner fails before executing any step (run 38852951996).
- No INNTIME Supabase staging credentials/authorized project, Stripe test webhook environment, or verified live deployment exists in this session.

## Refund development (2026-10-16)

- Added `src/lib/refund-policy.ts` with a conservative full-refund eligibility gate: previously paid, eligible order, matching successful Stripe payment, no existing courier and no prior refund.
- Added `src/lib/refunds.functions.ts`: authenticated platform admin/super_admin ONLY, reason required, full refund with immutable Stripe key `inntime:full-refund:<orderId>`, audited refund row, order only marked `refunded` after provider confirms `succeeded`.
- `INNTIME_ENABLE_LIVE_REFUNDS=false` independently blocks real-money refunds even if live payment keys are present. Stripe test-mode refunds are allowed for the eventual isolated QA environment.
- Added guarded admin-order UI and a link from the refund list. Stripe signed refund webhooks now reconcile full successful refunds into eligible order states and preserve manual refund audit notes/initiator when possible.
- Both vendor order operations and direct courier creation now reject any order with a recorded refund; prevents shipment after a refund is initiated.
- Added four Bun policy regression cases in `tests/refund-policy.test.ts`.
- **Not yet production-ready:** GitHub Actions still has zero runner / zero steps; new tests not executed there, no INNTIME-specific Supabase project or Stripe test credentials confirmed, and no refund transaction executed. Partial refunds, out-of-order refund updates across concurrent workers, courier-in-flight cases, and manual reversal require further integration work.

## Courier dispatch reliability update (2026-10-16)

- `runCreateDelivery` now claims the existing `deliveries(order_id)` unique index **before** making an Uber Direct HTTP request. Concurrent vendor tabs no longer independently send the first provider request when racing for the same order.
- API timeouts/uncertain responses keep a local reservation flagged for **manual reconciliation**, rather than automatically rebooking a potentially billable courier.
- After a valid Uber `id`, the reserved delivery is updated and the order moves `ready_for_pickup -> courier_requested` using compare-and-set. Database save/transition failures signal reconciliation instead of pretending dispatch succeeded.
- `adminRetryDelivery` refuses unreviewed real Uber retries; test-mode retries require a terminal test delivery and an order still ready for pickup. Provider integration and real-world courier dispatch have **not been tested**.
- Existing Uber request payload, fresh quote validity, rates, courier notifications, cancellation/reconciliation and the provider webhook remain to be validated before any live dispatch flag is enabled.

## Not verified / not finished

- New GitHub application is not verified as serving https://inntime.ca.
- Site content on the public domain remains the older INNTIME shop advertising one-hour delivery, Quebec-wide coverage, late hours and post-order payment.
- Release verification now has a public liveness endpoint `/api/public/health` with a build SHA when deployed through GitHub Actions; this is not a full database/payment readiness check.
- The new app differs in delivery promise, fee model, product catalog and payment flow. Do not switch DNS without business parity and data migration approval.
- No approved destination credentials, runtime secrets, production database linkage, transactional email/SMS setup or live payments have been verified.
- Full live Stripe payment / signed webhook / recovery test, real delivery dispatch, vendor operations, and customer notification tests are outstanding.
- Central TAKATAK identity and entitlement integration (if this vertical requires it) is not implemented and must retain tenant separation.
- Missing guest checkout and missing demonstrated order history import from the live shop.

## Release classification

**Development / integration — not production cutover-ready.** A green GitHub build is a necessary check, not proof of payment readiness or live deployment. See `docs/TASK_QUEUE.md` for executable next steps and `docs/DEPLOYMENT.md` for deployment prerequisites.
