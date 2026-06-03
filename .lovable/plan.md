
# Storefront upgrade — pricing, modifiers, SEO descriptions, futuristic zoom

The cake catalog already lives in `src/data/mock.ts` (~90 products across 16 categories). This plan layers production polish onto that catalog without touching payments, auth, or backend orchestration (those stay as Sub-phase C delivered them).

## 1. Reprice every cake (+$25)

In `src/data/mock.ts`, add a single transform that maps every `Variant.price` in `cakeProducts` and `cheesecake10` by `+25`. Patisseries, viennoiseries, pizza, biscuits are NOT cakes — they stay at current prices (confirm before merging if you'd rather raise those too). New floor: 6" = $55, 8" = $65, 10" = $75 (cheesecakes 10" = $75, Cannoli-misu 10" = $79, etc.). Images are preserved — no asset changes.

## 2. Modifier / add-on system

New file `src/data/modifiers.ts` exporting two groups:

- **Coulis (extras, multi-select)** — Strawberry $5.00, Caramel $5.00, Chocolat $5.00
- **Accessoires (multi-select with qty)** — Candle $5.00 (qty), Paper plates $0.50 ea (qty), Utensils $10.00 / pack of 100 (qty)

Each modifier carries: `id`, `group`, `label`, `priceCents`, `unit` (`each` | `pack-100`), `seoBlurb`.

Cart line type (`src/store/cart.ts`) extended with `modifiers: { id: string; qty: number; price: number; label: string }[]`. `cartTotal` sums base + modifier subtotal.

`CakeCard` is unchanged. The product detail route (`src/routes/cakes.$slug.tsx`) gets a Modifiers section above the Add-to-cart button: coulis as checkboxes, accessories as qty steppers. Selections are passed into `useCart.add`.

`CartDrawer` and `/cart` render each line's modifiers as bullet sub-items with their own prices.

## 3. AI- and SEO-proof descriptions for every product

Add a `description` (long, 60–120 words, French, ingredient + occasion + texture cues) and `seoKeywords: string[]` field to `Cake`. Generate them in-file with a per-product map. For mass coverage we'll write a deterministic template per cake family (chocolate, fruit, cheesecake, tiramisu, etc.) and override the 30 hero SKUs with handcrafted copy. Each detail page emits:

- `head()` with `<title>`, `meta description`, `og:title/description/image/type=product`, `twitter:card=summary_large_image`, canonical
- JSON-LD `Product` with `name`, `image`, `description`, `brand`, `offers` (price/currency/availability), `aggregateRating` placeholder if reviews exist
- JSON-LD `BreadcrumbList` (Home → Cakes → Category → Product)

`/cakes` listing keeps its existing head; we tighten the description + add JSON-LD `ItemList`.

## 4. Futuristic zoom on cake images

New component `src/components/site/CakeZoom.tsx`:

- Click image → opens a full-screen Radix `Dialog` with the high-res photo on a dark blurred backdrop.
- Pinch-zoom on touch, wheel-zoom on desktop, pan with drag — built with `framer-motion` (already a dep candidate; we'll `bun add framer-motion` if missing).
- Pointer-following parallax glow + subtle chromatic-aberration ring around the cake for the "futuristic" register.
- Inline hover state on the detail page shows a small "Zoom" badge with a magnifier icon to teach the affordance.
- Keyboard: `Esc` closes, `+ / −` zoom, arrow keys pan.

The card grid stays calm; zoom only triggers from the product detail hero image (and optionally from `CakeCard` via a corner icon — TBD).

## 5. Files

```text
src/data/mock.ts                 # +$25 transform, +description/seoKeywords
src/data/modifiers.ts            # NEW — coulis + accessoires catalog
src/store/cart.ts                # line.modifiers, total includes modifier subtotal
src/components/site/CakeZoom.tsx # NEW — futuristic image zoom dialog
src/components/site/CartDrawer.tsx # render modifier sub-lines
src/routes/cakes.$slug.tsx       # modifiers UI + zoom hero + Product JSON-LD + breadcrumbs
src/routes/cart.tsx              # render modifier sub-lines + recomputed total
src/routes/cakes.tsx             # ItemList JSON-LD, tightened meta
```

No DB migration. No checkout-engine change beyond surfacing modifier prices — `prepareCheckout` already recomputes from products/variants on the server, so I'll extend `LineInput` with an optional `modifiers` array and re-validate prices from `modifiers.ts` server-side (single source of truth) before adding to the order subtotal.

## 6. Out of scope (call out)

- No image replacement: the screenshots are reference for naming, not new assets. Existing curated images stay.
- No new categories or bakeries.
- No backend changes beyond the modifier validation in `checkout.functions.ts`.
- Stripe Elements activation still waits on `STRIPE_SECRET_KEY` + `STRIPE_WEBHOOK_SECRET`.

Reply **go** to build, or tell me what to change (e.g. "also bump patisseries +$25", "skip zoom for now", "modifiers in DB instead of mock").
