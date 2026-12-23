# Competitor and storefront parity review — 2026-12-10

Scope: read-only review of the current public INNTIME storefront and one direct Montréal cake competitor. This is a competitive feature comparison, not proof that advertised delivery capacity or operating promises have been fulfilled.

## Current INNTIME public storefront

Read-only page: https://inntime.ca/ (opened 2026-12-10).

The live homepage still shows the WooCommerce storefront, not the Cake Concierge GitHub application. Its visible claims include:
- one-hour cake delivery, 7 days a week, across Québec, and delivery until 3 a.m.;
- GPS order tracking, scheduled deliveries, free gift messaging and payment after checkout;
- a displayed $69.95 minimum purchase, $1.95 booking fee, and 10% promotion for orders over $150 using `save10`;
- selectable product options/variants on showcased cakes.

The page also contains generic “Welcome to the Alluring World of INNTIME” placeholder copy. These are observed page claims, not independent proof that the claims, service capacity or promotion are currently valid. Do not copy the live site's terms into the new application without the owner's business validation.

## Competitor: Les Glaceurs

Current public sources:
- FAQ: https://lesglaceurs.ca/pages/faq
- Example cake product: https://lesglaceurs.ca/collections/gateaux-et-cupcakes/products/gateau-le-new-yorkais
- Cake collections: https://lesglaceurs.ca/collections/gateaux

Observed capabilities:
- The example cake exposes portion sizes (5-inch, 6-inch and 8-inch), cake flavours and filling flavours as configurable selections.
- Selected products are marked for 24-hour pickup; orders must be submitted by 3 p.m. for next-day pickup. This is a pickup promise for eligible products, not a claim of 24-hour delivery.
- Custom cake/cupcake work may need up to five days and the FAQ recommends contacting the shop a week ahead.
- Delivery coverage is advertised across Montréal Island, the North Shore and the South Shore; stated delivery prices vary by location/distance from $9.99 to $29.99.
- The FAQ outlines email confirmation, preparation, packing, delivery partner handoff and shipment-tracking link. Corporate offerings include brand-colour customization, edible logo printing, individual boxes and recurring orders.

These details create a visible parity bar for the Cake Concierge app: real source-backed product variants and portion/flavour configuration; accurate preparation lead times and pickup/delivery windows; transparent area-based fees; a functioning custom-cake enquiry/merchant response; and customer order/shipment updates. The app must not invent any catalogue, add-on, merchant, delivery or price value to imitate a competitor.

## Repository status and recommended sequencing

PR #6 has added a server-side active PostgreSQL catalogue read path, validated option pricing, favourites and a dry-run-first WooCommerce import foundation. It is still draft and the latest CI repair must pass exact-head build/mobile/isolated database checks. The new migration/importer has not been applied to production, and no authentic WooCommerce export or active bakery UUID is available.

Priority sequence:
1. Complete exact-head CI and keep the PR draft until green.
2. Obtain the authentic owner-exported WooCommerce CSV and real active bakery UUID; inspect importer dry-run against an isolated authorized database.
3. Finish page/source parity using verified product, stock, option and delivery data.
4. Implement operational notification and custom-quote workflows only after authorized provider setup. No external message or real-order testing in this session.
5. Resolve approved hosting/runtime, backup/restore and rollback. Deploy only with an explicit exact-SHA owner release; verify the public versioned health response.

No cart, checkout, order, payment, courier or external messaging action was taken during this review.
