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
