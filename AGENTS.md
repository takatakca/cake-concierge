# Agent instructions

## Owner's LIVE-only and per-item approval rule (2026-12-06)

- GitHub + the connected Google Drive master register are coordination sources. Re-check current GitHub head, CI and open PRs before changing any file; do not treat old Drive notes as proof of a live deployment.
- **No purchases, payments, refunds, courier bookings, customer messages, email/SMS, external notifications, DNS cutovers or paid external-provider operations initiated by an agent without Matt's explicit YES for that specific item.** No blanket or inferred approval. GitHub source commits and read-only live verification are allowed by this development mission; provider side effects are not.
- **LIVE evidence only:** production readiness must be demonstrated on the actual public hostname and real tenant data. Isolated CI/tests and preview catalog data do not count as live acceptance. Never publish fake catalog or synthetic Uber quotes as real business data.
- **Domain collision:** both `takatakca/cake-concierge` (cake delivery) and `takatakca/INNTIME.CA` (Pizza Inntime) claim `inntime.ca`. Neither may automatically replace the WooCommerce public site until Matt chooses the destination, and host/backup/rollback and merchant catalog are confirmed. See `docs/DOMAIN_CONFLICT.md` and issue #5.
- Releases are manual-only, commit-specific, and never implicitly triggered by a main push. Required reviewer/environment protection must be verified outside source; repo variables alone cannot prove Matt approved.


## Work log rule (every agent: Claude, Codex, Cursor, people)

Cheap to follow: read only what is listed here.

1. **Before you start:** read `docs/AGENT_HANDOFF.md`, `docs/PROJECT_STATUS.md`, `docs/TASK_QUEUE.md`, the top of `WORKLOG.md` (`head -40 WORKLOG.md`), and the titles of open pull requests (`gh pr list`). If a line for the same work is `active` or has an open PR, do not redo it: continue that branch or pick other work.
2. **Claim it:** add one line at the top of the log with status `active`.
3. **Before you stop:** update your line with the status (`done`, `PR #n`, `blocked: reason`) and the next step. Commit and push it with your work. Never stop with unlogged work.
4. One line per piece of work, newest first. Details go in the PR, not the log.

Line format: `YYYY-MM-DD | agent | branch → PR | status | what | next step`

## Brand rule

Everything visual or written for TAKATAK follows `BRAND.md` (logo, colours, tagline, services). Electric blue on deep navy; never the old gold "TK" logo; green is for status only.

## Continuity files (required for every active development session)

Maintain `docs/PROJECT_STATUS.md`, `docs/TASK_QUEUE.md`, `docs/AGENT_HANDOFF.md`, `docs/DEPLOYMENT.md`, and `docs/DECISIONS.md` alongside `WORKLOG.md`.

Before ending a session, record the latest code commit, CI/test result, deployment **evidence** (or explicit absence), known blockers and the exact next action in `docs/AGENT_HANDOFF.md`. Never mark a GitHub push as a production deployment. Do not overwrite live storefront/DNS without an approved target, backup and release verification. No tracked secrets or destructive force-push.
