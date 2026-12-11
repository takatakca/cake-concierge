# INNTIME.CA — Decision log

## 2026-12-11 — CI green does not remove owner release gates

- Run [48674239289](https://github.com/takatakca/cake-concierge/actions/runs/48674239289) passed on the exact reviewed PR head `0d284360f45f67be350d348c0b1df8b7444c15fc`: 53 Bun tests; public source audit with no preview catalogue imports; build; TypeScript; Worker/page/mobile verification; disposable Supabase migrations, webhook/checkout/RLS tenant checks and disposable CSV importer tests. Artifact `inntime-build` ID 16467669610 was uploaded. Cloudflare deploy was skipped.
- The CI CSV fixture contained three synthetic test rows in temporary Postgres; it is not the authentic WooCommerce export and does not satisfy the production import task.
- PR #6 remains draft/open. Do not merge/deploy based on CI alone.
- Code/UI backlog corrected: language picker/persistence and mobile help geometry are present/tested, but translations are partial; privacy/optional storage UI exists but officer contact and legal review are incomplete; discount popup and functioning quote/SMTP path are absent/disabled; no verified slots/corporate/repeat/gift-card flows.
- Google Drive connection was disabled by administrator during this session; no Drive file write is claimed. Prior Drive decision evidence remains documented; synchronize Drive only when a permitted connection is restored.
- No email sent, payment, order, courier booking, purchase, production write, DNS change, secret edit, deployment, deletion, logout or reset.



# INNTIME.CA — Decision log\n\n## 2026-12-11 — CI green does not remove owner release gates

- Run [48674239289](https://github.com/takatakca/cake-concierge/actions/runs/48674239289) passed on the exact reviewed PR head `0d284360f45f67be350d348c0b1df8b7444c15fc`: 53 Bun tests; public source audit with no preview catalogue imports; build; TypeScript; Worker/page/mobile verification; disposable Supabase migrations, webhook/checkout/RLS tenant checks and disposable CSV importer tests. Artifact `inntime-build` ID 16467669610 was uploaded. Cloudflare deploy was skipped.
- The CI CSV fixture contained three synthetic test rows in temporary Postgres; it is not the authentic WooCommerce export and does not satisfy the production import task.
- PR #6 remains draft/open. Do not merge/deploy based on CI alone.
- Code/UI backlog corrected: language picker/persistence and mobile help geometry are present/tested, but translations are partial; privacy/optional storage UI exists but officer contact and legal review are incomplete; discount popup and functioning quote/SMTP path are absent/disabled; no verified slots/corporate/repeat/gift-card flows.
- Google Drive connection was disabled by administrator during this session; no Drive file write is claimed. Prior Drive decision evidence remains documented; synchronize Drive only when a permitted connection is restored.
- No email sent, payment, order, courier booking, purchase, production write, DNS change, secret edit, deployment, deletion, logout or reset.

