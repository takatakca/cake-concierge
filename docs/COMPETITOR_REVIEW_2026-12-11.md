# Competitor and storefront parity review — 2026-12-11

Scope: read-only comparison of INNTIME's previously observed public storefront/search cache and a direct Montréal bakery competitor. No orders or forms were submitted. Source pages are not independent evidence that advertised service capacity is fulfilled.

## INNTIME — public storefront evidence and limitation

- Prior direct read-only observation in this task (2026-12-10) recorded the current hostname serving the legacy WooCommerce cake shop rather than the Cake Concierge Worker.
- Current web fetch in this session could not retrieve `inntime.ca` or its `/api/public/health`, `/services`, or `/pricing` paths. The runtime's DNS resolver also could not resolve the host, which is a limit of this execution environment and must not be treated as proof of public DNS failure.
- Search index result for the root page was last crawled about a month ago and still advertises: 1-hour delivery seven days a week and across Québec; late service until 3 a.m.; GPS tracking; scheduled deliveries; gift with order; no need to pay online / payment after checkout; minimum purchase $69.95; booking fee $1.95; 10% off at $150 using `save10`; and configurable product variants. Treat these as cached storefront claims, not verified present-day terms or proof of fulfillment.
- Do not transfer these old offers, delivery claims, minimums or payment terms into the new application until the owner revalidates them and confirms business capacity.

## Competitor: Les Glaceurs

Current pages opened on 2026-12-11:
- [FAQ](https://lesglaceurs.ca/pages/faq)
- [Example cake — Gâteau Le New Yorkais](https://lesglaceurs.ca/collections/gateaux-et-cupcakes/products/gateau-le-new-yorkais)
- [Custom cake enquiry](https://lesglaceurs.ca/pages/formulaire-pour-gateau-personnalise)

Observed on the example cake page:
- Sizes: 5-inch (6–8 portions), 6-inch (12–15 portions), 8-inch (20–25 portions).
- Cake flavour choices include chocolate, vanilla and red velvet; filling choices include chocolate, vanilla, cream cheese, salted caramel combinations, strawberries, raspberries, and cookies & cream.
- The product is labelled 24-hour lead time. The FAQ clarifies that the 24-hour offer applies to eligible products ordered by 3 p.m. for **next-day in-store pickup**, not a blanket 24-hour delivery promise.

FAQ delivery/operations:
- Delivery coverage: Montréal Island, North Shore and South Shore.
- Published delivery prices vary by location/distance from $9.99 to $29.99; locations outside the regular zone require a custom quote.
- Custom cake/cupcake work can take up to five days; the competitor recommends contacting them at least one week in advance.
- After order and payment, the published process is email confirmation, preparation, packing, handoff to a delivery partner, then email shipping confirmation with a tracking link.
- Corporate offer lists brand-colour customization, edible logo printing, individual team boxes and recurring orders.
- These are competitor claims as published, not source data for INNTIME. Do not copy competitor product attributes, prices, fees or promises.

## Product and UX parity opportunities

A defensible gap list for INNTIME, only after owner-supplied source data and real operational support exist:
1. Import genuine size/portion and flavour/filling variants from the authorized catalogue; make all prices and option availability database-backed.
2. Distinguish next-day pickup, same-day delivery and custom-order prep lead times using real merchant capability, not inferred categories.
3. Explain service coverage and location-based delivery fees from the approved rate table.
4. Make custom requests actually reach a staffed inbox/queue, with a visible no-send state until that path is operational.
5. Provide truthful preparation/order status and dispatch/tracking updates only when real provider events exist.

Sources: FAQ and product/custom-order pages linked above; cached legacy storefront claims must be revalidated before reuse.