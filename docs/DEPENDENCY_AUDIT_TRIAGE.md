# Dependency audit triage (2026-12-20, Taktak)

Baseline: `npm audit` reports 39 findings (2 low, 16 moderate, 13 high, 8 critical), identical on main and on this branch. This PR did not introduce them.

## Experiment (scratch copy, nothing applied)
`npm audit fix --legacy-peer-deps` (semver-compatible, no `--force`) lowers the count from 39 to 1 (only `zod`, high, needs the 3.x to 4.x major).
Plain `npm audit fix` fails with ERESOLVE: `@tanstack/react-start@1.170.1` wants `vite>=8` as an optional peer, while `@lovable.dev/vite-tanstack-config@2.13.1` requires `vite<9`.

Result of that upgrade on a full copy of the repo:
- `bun test`: 86 pass / 0 fail (unchanged).
- `tsc --noEmit`: 101 errors (baseline 0).
- `vite build`: fails, `Could not resolve entry module "index.html"` (baseline builds).

So the lockfile bump is NOT safe to apply blindly. The TanStack Start plugin is no longer applied by the Lovable config with the new versions.

## Exact next step (needs owner and a CI-capable run)
1. Upgrade `@tanstack/react-start` and `@lovable.dev/vite-tanstack-config` together, check their changelog for the plugin change.
2. Re-run `tsc --noEmit`, `bun test`, `vite build`, then the live readiness checks.
3. `zod` 3 to 4 is a separate major migration (schemas, `@hookform/resolvers`).
No lockfile or package change is included in this commit.
