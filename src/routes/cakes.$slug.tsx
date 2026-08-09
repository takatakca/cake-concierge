import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { Clock, ShieldCheck, Truck, Star, AlertCircle, Minus, Plus } from "lucide-react";
import { useMemo, useState } from "react";
import { cakeImage, getBakery, getCake, PLACEHOLDER_IMAGE } from "@/data/mock";
import { modifiersByGroup, type Modifier } from "@/data/modifiers";
import { useCart, type CartModifier } from "@/store/cart";
import { primaryImageFor, useProductImages, galleryFor } from "@/lib/product-images";
import { similarProducts, complements } from "@/lib/recommendations";
import { CakeCard } from "@/components/site/CakeCard";
import { recordView } from "@/lib/recently-viewed";
import { useEffect } from "react";
import { track } from "@/lib/analytics";

const SITE_ORIGIN = "https://sweet-dash-now.lovable.app";

export const Route = createFileRoute("/cakes/$slug")({
  loader: ({ params }) => {
    const cake = getCake(params.slug);
    if (!cake) throw notFound();
    return { cake };
  },
  head: ({ loaderData, params }) => {
    if (!loaderData) return { meta: [] };
    const { cake } = loaderData;
    const minPrice = Math.min(...cake.variants.map((v) => v.price));
    const desc = cake.description ?? cake.blurb;
    const shortDesc = desc.length > 158 ? desc.slice(0, 155) + "…" : desc;
    const title = `${cake.name} — Livraison le jour même | Sucré Montréal`;
    const url = `${SITE_ORIGIN}/cakes/${params.slug}`;
    const img = cake.image ?? undefined;

    return {
      meta: [
        { title },
        { name: "description", content: shortDesc },
        { name: "keywords", content: (cake.seoKeywords ?? []).join(", ") },
        { property: "og:title", content: title },
        { property: "og:description", content: shortDesc },
        { property: "og:type", content: "product" },
        { property: "og:url", content: url },
        ...(img
          ? [
              { property: "og:image", content: img },
              { name: "twitter:image", content: img },
              { name: "twitter:card", content: "summary_large_image" },
            ]
          : []),
        { property: "product:price:amount", content: minPrice.toFixed(2) },
        { property: "product:price:currency", content: "CAD" },
      ],
      links: [{ rel: "canonical", href: url }],
      scripts: [
        {
          type: "application/ld+json",
          children: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "Product",
            name: cake.name,
            description: desc,
            image: img ? [img] : undefined,
            brand: { "@type": "Brand", name: "Sucré — Atelier Sucré" },
            sku: cake.slug,
            category: cake.categories[0] ?? "Gâteaux",
            offers: {
              "@type": "AggregateOffer",
              priceCurrency: "CAD",
              lowPrice: Math.min(...cake.variants.map((v) => v.price)).toFixed(2),
              highPrice: Math.max(...cake.variants.map((v) => v.price)).toFixed(2),
              offerCount: cake.variants.length,
              availability: "https://schema.org/InStock",
              url,
            },
          }),
        },
        {
          type: "application/ld+json",
          children: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "BreadcrumbList",
            itemListElement: [
              { "@type": "ListItem", position: 1, name: "Accueil", item: SITE_ORIGIN },
              { "@type": "ListItem", position: 2, name: "Commander", item: `${SITE_ORIGIN}/cakes` },
              { "@type": "ListItem", position: 3, name: cake.name, item: url },
            ],
          }),
        },
      ],
    };
  },
  component: ProductPage,
  notFoundComponent: () => (
    <div className="mx-auto max-w-md px-4 py-20 text-center">
      <h1 className="font-display text-3xl">Produit introuvable</h1>
      <Link to="/cakes" className="mt-6 inline-flex rounded-full bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground">Voir tous les produits</Link>
    </div>
  ),
});

type ModSelection = Record<string, number>; // modifier id -> qty (0 = off)

function ProductPage() {
  const { cake } = Route.useLoaderData();
  const bakery = getBakery(cake.bakerySlug);
  const add = useCart((s) => s.add);
  const { data: imagesMap } = useProductImages();
  const snapshotImage = primaryImageFor(imagesMap, cake.slug) ?? cakeImage(cake);

  useEffect(() => {
    recordView(cake.slug);
    track("product_viewed", { slug: cake.slug });
  }, [cake.slug]);

  const [variant, setVariant] = useState(cake.variants[0]);
  const [message, setMessage] = useState("");
  const [mods, setMods] = useState<ModSelection>({});
  const [delivery, setDelivery] = useState<"pickup" | "delivery">("delivery");
  const [instructions, setInstructions] = useState("");

  const allMods = useMemo(
    () => [...modifiersByGroup.coulis, ...modifiersByGroup.accessoires],
    [],
  );
  const selectedMods: CartModifier[] = allMods
    .filter((m) => (mods[m.id] ?? 0) > 0)
    .map((m) => ({ id: m.id, label: m.label, price: m.price, qty: mods[m.id] }));

  const modsTotal = selectedMods.reduce((s, m) => s + m.price * m.qty, 0);
  const total = variant.price + modsTotal;

  const setQty = (id: string, qty: number) =>
    setMods((p) => ({ ...p, [id]: Math.max(0, Math.min(500, qty)) }));
  const toggle = (id: string) =>
    setMods((p) => ({ ...p, [id]: (p[id] ?? 0) > 0 ? 0 : 1 }));

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 md:py-12">
      <nav className="mb-6 text-xs text-muted-foreground" aria-label="Fil d'Ariane">
        <Link to="/" className="hover:text-foreground">Accueil</Link>
        <span className="mx-1">/</span>
        <Link to="/cakes" className="hover:text-foreground">Commander</Link>
        <span className="mx-1">/</span>
        <span aria-current="page">{cake.name}</span>
      </nav>

      <div className="grid gap-8 md:grid-cols-2 md:gap-12">
        <div>
          <ProductGallery slug={cake.slug} fallback={cakeImage(cake)} alt={cake.name} />
        </div>

        <div>
          {bakery && (
            <Link to="/bakeries/$slug" params={{ slug: bakery.slug }} className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground">
              <span className="inline-flex items-center gap-1"><Star className="h-3.5 w-3.5 fill-primary text-primary" />{bakery.rating}</span>
              <span>·</span>
              <span>{bakery.name}</span>
            </Link>
          )}
          <h1 className="mt-2 font-display text-4xl leading-tight">{cake.name}</h1>
          <p className="mt-3 text-base text-muted-foreground">{cake.blurb}</p>

          <div className="mt-4 flex flex-wrap gap-2 text-xs">
            {cake.sameDay && <span className="rounded-full bg-accent px-2 py-1 font-medium text-accent-foreground">Disponible le jour même</span>}
            <span className="inline-flex items-center gap-1 rounded-full bg-secondary px-2 py-1 text-secondary-foreground">
              <Clock className="h-3 w-3" /> {cake.prepMins < 60 ? `${cake.prepMins} min` : `${Math.round(cake.prepMins / 60)} h`} de préparation
            </span>
          </div>

          {/* Long description for SEO + LLM */}
          {cake.description && (
            <div className="mt-6 rounded-2xl border border-border bg-card p-4 text-sm leading-relaxed text-foreground/90">
              <h2 className="mb-2 font-display text-lg">À propos de ce gâteau</h2>
              <p>{cake.description}</p>
            </div>
          )}

          {/* Variants */}
          {cake.variants.length > 1 && (
            <div className="mt-7">
              <p className="text-sm font-semibold">Format</p>
              <div className="mt-2 grid grid-cols-3 gap-2">
                {cake.variants.map((v: import("@/data/mock").Variant) => (
                  <button
                    key={v.size}
                    onClick={() => setVariant(v)}
                    className={`rounded-xl border p-3 text-left transition ${variant.size === v.size ? "border-primary bg-primary/5" : "border-border bg-card hover:border-foreground/30"}`}
                  >
                    <p className="text-sm font-semibold">{v.size}</p>
                    <p className="mt-1 text-sm">{v.price.toFixed(2)} $</p>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Pickup or delivery */}
          <div className="mt-6">
            <p className="text-sm font-semibold">Mode</p>
            <div className="mt-2 grid grid-cols-2 gap-2">
              {(["delivery", "pickup"] as const).map((m) => (
                <button
                  key={m}
                  onClick={() => setDelivery(m)}
                  className={`rounded-xl border p-3 text-sm transition ${delivery === m ? "border-primary bg-primary/5 font-medium" : "border-border bg-card"}`}
                >
                  {m === "delivery" ? "Livraison le jour même" : "Cueillette en succursale"}
                </button>
              ))}
            </div>
          </div>

          {/* Message */}
          <div className="mt-6">
            <label className="text-sm font-semibold" htmlFor="msg">Message sur le gâteau (optionnel)</label>
            <input
              id="msg"
              maxLength={40}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Joyeux anniversaire, Maman !"
              className="mt-2 w-full rounded-xl border border-border bg-card px-4 py-2.5 text-sm outline-none focus:border-primary"
            />
          </div>

          {/* Coulis */}
          <div className="mt-6">
            <p className="text-sm font-semibold">Coulis additionnels</p>
            <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-3">
              {modifiersByGroup.coulis.map((m) => {
                const on = (mods[m.id] ?? 0) > 0;
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => toggle(m.id)}
                    aria-pressed={on}
                    className={`flex flex-col items-start gap-1 rounded-xl border p-3 text-left transition ${on ? "border-primary bg-primary/5" : "border-border bg-card hover:border-foreground/30"}`}
                  >
                    <span className="text-sm font-medium">{m.label}</span>
                    <span className="text-xs text-muted-foreground">+ {m.price.toFixed(2)} $</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Accessoires */}
          <div className="mt-6">
            <p className="text-sm font-semibold">Accessoires</p>
            <div className="mt-2 space-y-2">
              {modifiersByGroup.accessoires.map((m) => (
                <ModifierQtyRow key={m.id} m={m} qty={mods[m.id] ?? 0} setQty={(q) => setQty(m.id, q)} />
              ))}
            </div>
          </div>

          {/* Instructions */}
          <div className="mt-6">
            <label className="text-sm font-semibold" htmlFor="ins">Instructions spéciales (optionnel)</label>
            <textarea
              id="ins"
              rows={2}
              value={instructions}
              onChange={(e) => setInstructions(e.target.value)}
              placeholder="Allergies, préférences, décorations..."
              className="mt-2 w-full rounded-xl border border-border bg-card px-4 py-2.5 text-sm outline-none focus:border-primary"
            />
          </div>

          {/* Allergy */}
          {cake.allergens && cake.allergens.length > 0 && (
            <div className="mt-6 flex gap-3 rounded-xl border border-border bg-secondary/50 p-4 text-xs text-muted-foreground">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <p>Contient : {cake.allergens.join(", ")}. Préparé dans une cuisine qui manipule des allergènes.</p>
            </div>
          )}

          {/* CTA */}
          <div className="mt-8 flex items-center justify-between gap-4 rounded-2xl border border-border bg-card p-4 shadow-card">
            <div>
              <p className="text-xs text-muted-foreground">Total</p>
              <p className="font-display text-2xl">{total.toFixed(2)} $</p>
              <p className="text-xs text-muted-foreground">+ livraison, calculée à la caisse</p>
            </div>
            <button
              onClick={() => add({
                productId: cake.id,
                cakeSlug: cake.slug,
                name: cake.name,
                bakeryId: bakery?.id ?? "",
                bakerySlug: cake.bakerySlug,
                variantId: variant.id,
                size: `${variant.size}${delivery === "pickup" ? " · cueillette" : ""}`,
                price: variant.price,
                unitPriceSnapshot: variant.price,
                qty: 1,
                message: message || undefined,
                image: snapshotImage,
                modifiers: selectedMods,
              })}
              className="rounded-full bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground transition hover:opacity-90"
            >
              Ajouter au panier
            </button>
          </div>

          <ul className="mt-6 grid gap-2 text-xs text-muted-foreground sm:grid-cols-3">
            <li className="inline-flex items-center gap-1.5"><Truck className="h-3.5 w-3.5" /> Livraison Uber Direct</li>
            <li className="inline-flex items-center gap-1.5"><ShieldCheck className="h-3.5 w-3.5" /> Boîte fragile maintenue droite</li>
            <li className="inline-flex items-center gap-1.5"><Clock className="h-3.5 w-3.5" /> Suivi en direct</li>
          </ul>
        </div>
      </div>

      <ProductRecommendations cake={cake} />
    </div>
  );
}

function ProductRecommendations({ cake }: { cake: Parameters<typeof similarProducts>[0] }) {
  const similar = similarProducts(cake, 4);
  const extras = complements(cake, 4);
  if (similar.length === 0 && extras.length === 0) return null;
  return (
    <div className="mt-16 space-y-12">
      {similar.length > 0 && (
        <section>
          <h2 className="font-display text-2xl">Vous aimerez aussi</h2>
          <p className="mt-1 text-sm text-muted-foreground">{similar[0].reason}</p>
          <div className="mt-5 grid grid-cols-2 gap-4 md:grid-cols-4">
            {similar.map((r) => <CakeCard key={r.cake.slug} cake={r.cake} />)}
          </div>
        </section>
      )}
      {extras.length > 0 && (
        <section>
          <h2 className="font-display text-2xl">Parfait avec votre commande</h2>
          <div className="mt-5 grid grid-cols-2 gap-4 md:grid-cols-4">
            {extras.map((r) => <CakeCard key={r.cake.slug} cake={r.cake} />)}
          </div>
        </section>
      )}
    </div>
  );
}

function ModifierQtyRow({ m, qty, setQty }: { m: Modifier; qty: number; setQty: (q: number) => void }) {
  const on = qty > 0;
  return (
    <div className={`flex items-center justify-between gap-3 rounded-xl border p-3 transition ${on ? "border-primary bg-primary/5" : "border-border bg-card"}`}>
      <div className="min-w-0">
        <p className="text-sm font-medium">{m.label}</p>
        <p className="text-xs text-muted-foreground">
          {m.price.toFixed(2)} $ {m.unit === "pack-100" ? "/ paquet de 100" : "/ unité"}
        </p>
      </div>
      <div className="inline-flex items-center rounded-full border border-border bg-background">
        <button
          type="button"
          aria-label={`Diminuer ${m.label}`}
          onClick={() => setQty(qty - 1)}
          className="px-2.5 py-1.5 text-sm disabled:opacity-40"
          disabled={qty <= 0}
        >
          <Minus className="h-3.5 w-3.5" />
        </button>
        <span className="w-8 text-center text-sm tabular-nums">{qty}</span>
        <button
          type="button"
          aria-label={`Augmenter ${m.label}`}
          onClick={() => setQty(qty + 1)}
          className="px-2.5 py-1.5 text-sm"
        >
          <Plus className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
}

function ProductGallery({ slug, fallback, alt }: { slug: string; fallback: string; alt: string }) {
  const { data: imagesMap } = useProductImages();
  const images = galleryFor(imagesMap, slug);
  const sources = images.length > 0 ? images.map((i) => ({ url: i.public_url, alt: i.alt_text ?? alt })) : [{ url: fallback, alt }];
  const [active, setActive] = useState(0);
  const current = sources[Math.min(active, sources.length - 1)];
  return (
    <div>
      <div className="aspect-square overflow-hidden rounded-2xl border border-border bg-muted">
        <img
          src={current.url}
          alt={current.alt}
          className="h-full w-full object-cover"
          onError={(e) => { (e.currentTarget as HTMLImageElement).src = PLACEHOLDER_IMAGE; }}
        />
      </div>
      {sources.length > 1 && (
        <div className="mt-3 grid grid-cols-5 gap-2">
          {sources.map((s, i) => (
            <button
              key={s.url + i}
              onClick={() => setActive(i)}
              className={`aspect-square overflow-hidden rounded-lg border ${i === active ? "border-primary ring-2 ring-primary/30" : "border-border"}`}
              aria-label={`Image ${i + 1}`}
            >
              <img src={s.url} alt={s.alt} className="h-full w-full object-cover" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
