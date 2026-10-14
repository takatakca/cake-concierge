# INNTIME.CA — GitHub deployment and production handover

Updated: 2026-10-14. Repository: `takatakca/cake-concierge` (main).

## Product / existing live site

- This repository contains an independent TanStack Start + React application, branded INNTIME.
- `https://inntime.ca` already serves an existing cake storefront. Do **not** overwrite its hosting, database, DNS, or document root until the old site has been backed up and the destination verified.
- The GitHub workflow builds on every push to `main`. A passing build is not proof that `inntime.ca` has been switched to this application.
- The current application has Cloudflare-specific configuration (`@cloudflare/vite-plugin`, `wrangler.jsonc`, `src/server.ts`). MochaHost / Coolify need their own compatible runtime adapter and deployment specification; do not point a PHP document root at these TypeScript sources.

## Existing INNTIME storefront gap analysis (public site reviewed 2026-10-14)

The existing website advertises **cake delivery in one hour**, service throughout Quebec, late-night deliveries (until 3 a.m.), tracking, scheduled delivery, payment **after** checkout rather than mandatory online prepayment, a minimum-purchase figure, and promotional offers.

The new repository instead targets a **same-day Montréal multi-bakery marketplace**, calculated courier quotes and Stripe online payment. These are materially different customer journeys and fulfillment promises. Do not migrate the domain without:
- Reproducing or explicitly retiring approved one-hour / overnight / province-wide service promises, with operational capacity confirmed.
- Defining whether checkout is online prepayment, post-checkout transfer, or both; keep backend status transitions consistent with the chosen payment method.
- Migrating actual WooCommerce or existing store products, prices, promotions, customer data, orders, and delivery/policy information only with authorized access and backup.
- Verifying order minimums, delivery eligibility, tax presentation and opening hours against the live business, not mock catalog data.

This is a checklist, not a claim that these customer-facing promises are currently supported by the GitHub application. Public reference: https://inntime.ca/ .

## GitHub Actions configuration

File: `.github/workflows/inntime.yml`.

- Build uses Node 22 and `bun install --frozen-lockfile` against `bun.lock`.
- Repository **variables**: `INNTIME_SUPABASE_URL`, `INNTIME_SUPABASE_PUBLISHABLE_KEY`, `INNTIME_STRIPE_PUBLISHABLE_KEY`. These are public browser-facing values only.
- Production deploy is off by default. Set the repo variable `INNTIME_DEPLOY_TARGET=cloudflare` only if Cloudflare Workers is the approved destination.
- For that optional job, configure secrets `INNTIME_CLOUDFLARE_ACCOUNT_ID` and `INNTIME_CLOUDFLARE_API_TOKEN` and approve the `production` environment.
- Cloudflare Worker publication and routing the hostname `inntime.ca` to it are **two different steps**. Verify the Worker, TLS, DNS/route configuration, and roll-back before switching domain traffic.
- If production is on MochaHost or Contabo, keep the Cloudflare job disabled and implement an adapter and deployment target specific to that platform.

## Runtime secrets (never commit)

See `.env.example` for names only.

- Supabase public URL/publishable key in browser; `SUPABASE_SERVICE_ROLE_KEY` only on the server.
- Stripe secret and webhook signing secret only on the server.
- Uber Direct customer ID, client ID and client secret only on the server.
- Configure OAuth redirect origins and Supabase Auth site URL for `https://inntime.ca`.
- Configure signed Stripe webhook at `https://inntime.ca/api/public/webhooks/stripe` when DNS is switched.
- The repository previously tracked `.env`. Its removal from `main` does not erase Git history. Rotate all confidential credentials that might have appeared in previous commits before production use.

## Commerce release gates

- The server can create orders and Stripe PaymentIntents and an initial Stripe Payment Element UI is implemented, but its production setup and end-to-end confirmation are not yet verified. **Do not enable paid fulfillment** based only on order creation.
- Stripe webhook confirmation must be used as the payment authority; never trust client-side payment or order total.
- Finish live delivery quotation, authenticated vendors, operational notification emails/SMS, refunds, and verification of final order states.
- Ensure current DB migrations are deployed with RLS intact to the correct Supabase project; avoid running against the current store database without a backup.
- Reconcile product/pricing/inventory from the existing live storefront before declaring the new catalog authoritative. Live checkout never re-imports demo products unless explicitly enabled through `INNTIME_ALLOW_MOCK_CATALOG_SEED=true`, which is **not recommended in production**. Seed demonstration data only against a dedicated test database.
- Final DNS cutover requires backup + rollback plan, real card test in test mode, webhook signature check, delivery test, and verified owner approval.

## Continuation protocol

Read `AGENTS.md`, `WORKLOG.md`, open PRs, and the existing audits. Claim non-overlapping work, commit changes, update the worklog, and keep unverified features explicitly labelled. Do not claim a live deployment because GitHub accepted a commit.
