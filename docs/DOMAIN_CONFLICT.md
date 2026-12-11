## 2026-12-10 — Owner intention confirmed; live cutover not proven

The branch contains the 2026-12-08 Drive handoff decision that Cake Concierge is the intended project for `inntime.ca`. Treat this as the selected product/repository, not as permission to replace the existing storefront or alter DNS.

A read-only homepage open on 2026-12-10 still showed the live WooCommerce cake store and its legacy claims (one-hour delivery, Québec-wide coverage, late service, tracking and payment after checkout). No matching Worker release SHA was visible or verified. The /api/public/health, /services and /pricing endpoints were not independently retrievable in the web check; older handoff records report 404 for those routes. No checkout or transaction was attempted.

**Release status:** intent selected; host ownership, independently restorable backup, restore rehearsal, rollback, catalogue/terms parity, production database and exact-SHA manual release remain unverified. No DNS, deploy, production DB or external-provider operation was performed.

# INNTIME.CA — conflicting repositories and LIVE release ownership

**Verified 2026-12-06, read-only.** This is a blocker record, not a decision to move a domain.

| Source | Project | Public target claim | Evidence |
| --- | --- | --- | --- |
| [Private cake-concierge](https://github.com/takatakca/cake-concierge) | Cake delivery storefront, React/TanStack/Cloudflare + Supabase | `https://inntime.ca` | Repo HEAD `b42c7fc01512943d7f5b21e694fcbb16329e23b8` had successful hosted CI run `47590472394`; public website has not been proven to run its Worker |
| [Public INNTIME.CA](https://github.com/takatakca/INNTIME.CA) | **Pizza Inntime**, three Montréal restaurant locations, static menu site | `https://inntime.ca` | Its README/COMPANY-INFORMATION.md assigns same domain and [PR #2](https://github.com/takatakca/INNTIME.CA/pull/2) is open |
| [Public existing site](https://inntime.ca/) | Existing WooCommerce cake-delivery store | Actually serves the hostname on 2026-12-06 | Read-only GET shows cakes, 1-hour delivery, payment after checkout, minimum purchase and promotion terms; no checkout performed |
| Google Drive coordination | Canonical TAKATAK organization index and brand register | Lists both records separately | Drive `00 — FICHIER MAÎTRE — Coordination des agents, missions et index des clients.md` and `coordination-master-final.md`, read 2026-12-06; historical text may be outdated about present public DNS |

## Release requirements and exact human decisions

1. Matt must choose **which business and repository** should publish to `inntime.ca`. Do not automatically reinterpret a cake delivery storefront as Pizza Inntime or vice versa.
2. Confirm legacy WooCommerce hosting owner, database files, backup/restore check and rollback destination. Confirm actual pricing, minimum, cash-after-checkout promises and delivery regions versus proposed new app. Any variation needs a business decision.
3. Identify the authorized Supabase tenant/project and operator access, without borrowing a different TAKATAK product database.
4. Do not buy domains, place orders, create charges/refunds, dispatch couriers, contact customers or run paid integrations without Matt's YES for **each** action.
5. No fake/live confusion. Development tests are isolated. Real production launch needs an approved release with a public SHA-matching health endpoint and actual approved provider/customer/merchant acceptance.
6. No automatic deploys from `main`; exact-SHA manual dispatch and production review. The release guard intentionally blocks when public routes reference local preview inventory.

**Status:** unresolved / no cutover. The coding work in `cake-concierge` can proceed independently. Continue tracking [issue #5](https://github.com/takatakca/cake-concierge/issues/5) until the owner confirms the live destination.


## 2026-12-08 — Owner's project choice recorded in Drive

The dedicated Cake Concierge Drive handoff note (Google Doc ID `16lBzBzrWD3mIN2-jOyQFkDlbsmTJNPM4_J9uEK8TC5Q`) records that Matt confirmed **Cake Concierge is the project intended for `inntime.ca`**. This clarifies which application the owner intends to use; it is **not** authorization to change DNS, overwrite the current WooCommerce storefront, or perform the production cutover.

Still required before any public switch: identify the current hosting account/runtime, obtain the authorized production database and operator access, produce and verify a restorable WooCommerce backup and rollback plan, reconcile the actual catalogue and business promises, and obtain Matt's explicit cutover approval. Keep issue #5 open. The separate `takatakca/INNTIME.CA` Pizza Inntime repository still exists; do not deploy it to this hostname.


## 2026-12-11 — Reconfirm domain intention; production ownership/cutover still unverified

- Owner's 2026-12-08 Drive handoff decision, previously read and recorded, identifies Cake Concierge as the intended project for `inntime.ca`. It does not authorize replacing the current live WooCommerce shop.
- The prior 2026-12-10 read-only observation recorded the public hostname serving the old WooCommerce cake storefront. On 2026-12-11 this session could not fetch the hostname via web retrieval; the runtime DNS lookup also failed locally, which does not prove the public domain is down. Search-index page cache from last month still shows the legacy 1-hour delivery / Québec-wide / 3 a.m. / GPS / pay-after-checkout marketing claims. Do not treat cache as current acceptance evidence.
- No matching Worker `/api/public/health` release SHA verified. No DNS edit, host cutover, deploy, production database migration or restore was performed.
- Current PR #6 exact HEAD `0d284360f45f67be350d348c0b1df8b7444c15fc` passes CI run 48674239289; the deployment job was skipped. App CI is not proof of production readiness.
- Current blocker list: authentic WooCommerce CSV + active bakery UUID; authorized production database and runtime; hosting owner; independent backup/restore/rollback; product/pricing/delivery/payment-policy reconciliation; explicit exact-SHA release approval and protected environment.
- Google Drive integration is currently disabled by the administrator in this ChatGPT session, so no Drive file update could be made. The historical owner-intent note is only retained here as previously recorded evidence; do not claim it was refreshed today.

