# INNTIME.CA — Cake concierge & delivery marketplace

Production domain: https://inntime.ca · Main branch: `main`

## Application

Independent React 19 / TanStack Start / Vite / TypeScript application, with product catalog, cart, quote-based delivery, Supabase Auth and order data, Stripe server PaymentIntents/webhooks, courier lifecycle, merchant and admin pages. The app is in the process of being detached from its original Lovable scaffolding. Google login/signup now use standard Supabase Auth OAuth; configure Google's provider, authorized callback and INNTIME redirect URL allowlist on the intended Supabase project before declaring that flow live. The Lovable Vite build preset still remains pending a verified replacement.

**This GitHub application and the currently published `inntime.ca` storefront are not yet confirmed to share a deployment pipeline.** Never overwrite live hosting or the existing database without a backup and a verified rollback procedure.

## Start development

1. Install Node 22 and Bun.
2. Copy `.env.example` to `.env` and supply your own public Supabase URL and publishable key. Store service role, Stripe and Uber secrets only on the trusted server; do not commit them.
3. Run `bun install --frozen-lockfile`.
4. Run `bun run dev`. Build via `bun run build`.

## Deployment

- `.github/workflows/inntime.yml` builds code pushed to `main`.
- Cloudflare deployment is **off** until `INNTIME_DEPLOY_TARGET=cloudflare` and dedicated deployment credentials are configured. The app has a Cloudflare SSR adapter; a MochaHost or Coolify deployment requires a compatible runtime specification first.
- Consult [deployment checklist](docs/INNTIME_DEPLOYMENT.md) for GitHub variables, secrets, DNS, database and the switch-over plan.

## Current production constraints

The app can create orders and Stripe PaymentIntents and now includes a Stripe Payment Element UI gated behind a browser-safe publishable key. **This UI has not been verified in a live environment.** A created order is **not** a paid order: fulfillment requires webhook-confirmed settlement. Real payment and dispatch must remain disabled pending end-to-end validation and deployment configuration. A customer may resume an unpaid/failed PaymentIntent on their order page. Live keys require `INNTIME_ENABLE_LIVE_PAYMENTS=true` and a legitimate, order-bound delivery quote; demo courier quotes cannot authorize real charges.

The marketing/catalog screens include demonstration data. Checkout does not overwrite live merchant inventory from those examples. To seed a test-only catalog, explicitly set `INNTIME_ALLOW_MOCK_CATALOG_SEED=true` on an isolated database (never in live production). Compare all product names, vendors, prices and operating promises with the actual INNTIME business before publishing the new storefront as the source of truth.

## Further reading

- [Agent instructions](AGENTS.md) and [work log](WORKLOG.md)
- [Payments audit](docs/AUDIT_2026-06-02.md) and [Stripe setup](docs/STRIPE_SETUP.md)
- [Phone OTP](docs/PHONE_OTP_SETUP.md)
