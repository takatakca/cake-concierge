# Agent instructions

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
