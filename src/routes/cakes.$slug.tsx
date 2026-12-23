import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { Clock, Star } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { getPublicCatalog, type CatalogProduct, type CatalogVariant } from "@/lib/catalogue.functions";
import { useCart, type CartModifier } from "@/store/cart";
import { primaryImageFor, useProductImages, galleryFor } from "@/lib/product-images";
import { similarProducts, complements } from "@/lib/recommendations";
import { CakeCard } from "@/components/site/CakeCard";
import { recordView } from "@/lib/recently-viewed";
import { track } from "@/lib/analytics";
import { schemaOfferAvailability } from "@/lib/catalogue-availability";

const SITE_ORIGIN = "https://inntime.ca";

export const Route = createFileRoute("/cakes/$slug")({
  loader: async ({ params }) => {
    const catalog = await getPublicCatalog();
    const cake = catalog.products.find((product) => product.slug === params.slug);
    if (!cake) throw notFound();
    return { cake, products: catalog.products };
  },
  head: ({ loaderData, params }) => {
    if (!loaderData) return { meta: [] };
    const { cake } = loaderData;
    const minPrice = Math.min(...cake.variants.map((variant) => variant.price));
    const maxPrice = Math.max(...cake.variants.map((variant) => variant.price));
    const desc = cake.description ?? cake.blurb;
    const shortDesc = desc.length > 158 ? desc.slice(0, 155) + "…" : desc;
    const title = `${cake.name} — ${cake.bakery.name} | INNTIME`;
    const url = `${SITE_ORIGIN}/cakes/${params.slug}`;
    const img = cake.image ?? undefined;

    return {
      meta: [
        { title }, { name: "description", content: shortDesc },
        { property: "og:title", content: title }, { property: "og:description", content: shortDesc },
        { property: "og:type", content: "product" }, { property: "og:url", content: url },
        ...(img ? [{ property: "og:image", content: img }, { name: "twitter:image", content: img }, { name: "twitter:card", content: "summary_large_image" }] : []),
        { property: "product:price:amount", content: minPrice.toFixed(2) },
        { property: "product:price:currency", content: "CAD" },
      ],
      links: [{ rel: "canonical", href: url }],
      scripts: [{
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org", "@type": "Product", name: cake.name,
          description: desc, image: img ? [img] : undefined, brand: { "@type": "Brand", name: cake.bakery.name },
          sku: cake.slug, category: cake.categoryName ?? undefined,
          offers: {
            "@type": "AggregateOffer", priceCurrency: "CAD", lowPrice: minPrice.toFixed(2),
            highPrice: maxPrice.toFixed(2), offerCount: cake.variants.length,
            availability: schemaOfferAvailability(cake.variants), url,
          },
        }),
      }],
    };
  },
  component: ProductPageRoute,
  notFoundComponent: () => (
    <div className="mx-auto max-w-md px-4 py-20 text-center">
      <h1 className="font-display text-3xl">Produit introuvable ou indisponible</h1>
      <Link to="/cakes" className="mt-6 inline-flex rounded-full bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground">Voir les produits disponibles</Link>
    </div>
  ),
});

function ProductPageRoute() {
  const { cake, products } = Route.useLoaderData();
  return <ProductPage key={cake.id} cake={cake} products={products} />;
}

function ProductPage({ cake, products }: { cake: CatalogProduct; products: CatalogProduct[] }) {
  const add = useCart((state) => state.add);
  const { data: imagesMap } = useProductImages();
  const snapshotImage = primaryImageFor(imagesMap, cake.slug) ?? cake.image ?? "";
  const [variant, setVariant] = useState<CatalogVariant>(cake.variants[0]);
  const [message, setMessage] = useState("");
  const [selectedOptions, setSelectedOptions] = useState<Record<string, boolean>>({});
  const [adding, setAdding] = useState(false);

  useEffect(() => {
    recordView(cake.slug);
    track("product_viewed", { slug: cake.slug });
  }, [cake.slug]);

  const selectedMods: CartModifier[] = useMemo(() => cake.optionGroups.flatMap((group) =>
    group.options.filter((option) => selectedOptions[option.id])
      .map((option) => ({ id: option.id, label: option.name, price: option.price, qty: 1 })),
  ), [cake.optionGroups, selectedOptions]);
  const optionTotal = selectedMods.reduce((sum, option) => sum + option.price, 0);
  const total = variant.price + optionTotal;
  const missingRequired = cake.optionGroups.some((group) => {
    const count = group.options.filter((option) => selectedOptions[option.id]).length;
    return count < (group.required ? Math.max(1, group.minSelections) : group.minSelections)
      || count > group.maxSelections;
  });

  const toggleOption = (groupId: string, optionId: string, maxSelections: number) => {
    const group = cake.optionGroups.find((item) => item.id === groupId);
    if (!group) return;
    setSelectedOptions((current) => {
      if (current[optionId]) return { ...current, [optionId]: false };
      const selectedCount = group.options.filter((option) => current[option.id]).length;
      if (selectedCount >= maxSelections) return current;
      return { ...current, [optionId]: true };
    });
  };

  const handleAdd = () => {
    if (missingRequired || adding) return;
    setAdding(true);
    add({
      productId: cake.id,
      cakeSlug: cake.slug,
      name: cake.name,
      bakeryId: cake.bakeryId,
      bakerySlug: cake.bakerySlug,
      variantId: variant.id,
      size: variant.size,
      price: variant.price,
      unitPriceSnapshot: variant.price,
      qty: 1,
      message: message.trim() || undefined,
      image: snapshotImage,
      modifiers: selectedMods,
    });
    setAdding(false);
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 md:py-12">
      <nav className="mb-6 text-xs text-muted-foreground" aria-label="Fil d'Ariane">
        <Link to="/" className="hover:text-foreground">Accueil</Link><span className="mx-1">/</span>
        <Link to="/cakes" className="hover:text-foreground">Commander</Link><span className="mx-1">/</span>
        <span aria-current="page">{cake.name}</span>
      </nav>

      <div className="grid gap-8 md:grid-cols-2 md:gap-12">
        <ProductGallery slug={cake.slug} fallback={snapshotImage} alt={cake.name} />
        <div>
          <Link to="/bakeries/$slug" params={{ slug: cake.bakery.slug }}
            className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground">
            {cake.bakery.rating !== null && <span className="inline-flex items-center gap-1"><Star className="h-3.5 w-3.5 fill-primary text-primary" />{cake.bakery.rating.toFixed(1)}</span>}
            <span>{cake.bakery.name}</span>
          </Link>
          <h1 className="mt-2 font-display text-4xl leading-tight">{cake.name}</h1>
          <p className="mt-3 text-base text-muted-foreground">{cake.blurb}</p>
          <div className="mt-4 flex flex-wrap gap-2 text-xs">
            {cake.sameDay && <span className="rounded-full bg-accent px-2 py-1 font-medium text-accent-foreground">Jour même confirmé par le commerce</span>}
            <span className="inline-flex items-center gap-1 rounded-full bg-secondary px-2 py-1 text-secondary-foreground">
              <Clock className="h-3 w-3" /> {cake.prepMins < 60 ? `${cake.prepMins} min` : `${Math.round(cake.prepMins / 60)} h`} de préparation
            </span>
          </div>

          {cake.description && (
            <div className="mt-6 rounded-2xl border border-border bg-card p-4 text-sm leading-relaxed text-foreground/90">
              <h2 className="mb-2 font-display text-lg">Description du commerce</h2>
              <p>{cake.description}</p>
            </div>
          )}

          {cake.variants.length > 1 && (
            <div className="mt-7">
              <p className="text-sm font-semibold">Format</p>
              <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-3">
                {cake.variants.map((item) => (
                  <button key={item.id} type="button" onClick={() => setVariant(item)}
                    className={`rounded-xl border p-3 text-left transition ${variant.id === item.id ? "border-primary bg-primary/5" : "border-border bg-card hover:border-foreground/30"}`}>
                    <p className="text-sm font-semibold">{item.size}</p>
                    <p className="mt-1 text-sm">{item.price.toFixed(2)} $</p>
                  </button>
                ))}
              </div>
            </div>
          )}
          {cake.variants.length === 1 && (
            <p className="mt-6 text-sm font-semibold">Format : {variant.size}</p>
          )}

          {cake.optionGroups.map((group) => (
            <fieldset key={group.id} className="mt-6">
              <legend className="text-sm font-semibold">
                {group.name}{group.required ? " (requis)" : " (facultatif)"}
              </legend>
              <p className="mt-1 text-xs text-muted-foreground">
                Choisissez jusqu'à {group.maxSelections} option{group.maxSelections > 1 ? "s" : ""}
              </p>
              <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2">
                {group.options.map((option) => {
                  const selected = Boolean(selectedOptions[option.id]);
                  return (
                    <button key={option.id} type="button" aria-pressed={selected}
                      onClick={() => toggleOption(group.id, option.id, group.maxSelections)}
                      className={`flex items-center justify-between gap-3 rounded-xl border p-3 text-left transition ${selected ? "border-primary bg-primary/5" : "border-border bg-card hover:border-foreground/30"}`}>
                      <span className="text-sm font-medium">{option.name}</span>
                      <span className="shrink-0 text-xs text-muted-foreground">{option.price >= 0 ? "+" : ""}{option.price.toFixed(2)} $</span>
                    </button>
                  );
                })}
              </div>
            </fieldset>
          ))}

          <div className="mt-6">
            <label className="text-sm font-semibold" htmlFor="msg">Message sur le gâteau (optionnel)</label>
            <input id="msg" maxLength={40} value={message} onChange={(event) => setMessage(event.target.value)}
              placeholder="Joyeux anniversaire, Maman !"
              className="mt-2 w-full rounded-xl border border-border bg-card px-4 py-2.5 text-sm outline-none focus:border-primary" />
          </div>

          <div className="mt-8 flex items-center justify-between gap-4 rounded-2xl border border-border bg-card p-4 shadow-card">
            <div>
              <p className="text-xs text-muted-foreground">Sous-total produit et options</p>
              <p className="font-display text-2xl">{total.toFixed(2)} $</p>
              <p className="text-xs text-muted-foreground">Taxes et livraison calculées à la caisse</p>
            </div>
            <button type="button" disabled={missingRequired || adding} onClick={handleAdd}
              className="rounded-full bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50">
              Ajouter au panier
            </button>
          </div>
          <p className="mt-3 text-xs text-muted-foreground">Les options et prix sont chargés depuis le catalogue actif du commerce.</p>
        </div>
      </div>

      <ProductRecommendations cake={cake} products={products} />
    </div>
  );
}

function ProductRecommendations({ cake, products }: { cake: CatalogProduct; products: CatalogProduct[] }) {
  const similar = similarProducts(cake, products, 4);
  const extras = complements(cake, products, 4);
  if (similar.length === 0 && extras.length === 0) return null;
  return (
    <div className="mt-16 space-y-12">
      {similar.length > 0 && (
        <section>
          <h2 className="font-display text-2xl">Vous aimerez aussi</h2>
          <p className="mt-1 text-sm text-muted-foreground">{similar[0].reason}</p>
          <div className="mt-5 grid grid-cols-2 gap-4 md:grid-cols-4">
            {similar.map((item) => <CakeCard key={item.cake.id} cake={item.cake} />)}
          </div>
        </section>
      )}
      {extras.length > 0 && (
        <section>
          <h2 className="font-display text-2xl">Autres produits du même commerce</h2>
          <p className="mt-1 text-sm text-muted-foreground">{extras[0].reason}</p>
          <div className="mt-5 grid grid-cols-2 gap-4 md:grid-cols-4">
            {extras.map((item) => <CakeCard key={item.cake.id} cake={item.cake} />)}
          </div>
        </section>
      )}
    </div>
  );
}

function ProductGallery({ slug, fallback, alt }: { slug: string; fallback: string; alt: string }) {
  const { data: imagesMap } = useProductImages();
  const images = galleryFor(imagesMap, slug);
  const sources = images.length > 0 ? images.map((image) => ({ url: image.public_url, alt: image.alt_text ?? alt }))
    : fallback ? [{ url: fallback, alt }] : [];
  const [active, setActive] = useState(0);
  const current = sources[Math.min(active, sources.length - 1)];
  return (
    <div>
      <div className="aspect-square overflow-hidden rounded-2xl border border-border bg-muted">
        {current ? <img src={current.url} alt={current.alt} className="h-full w-full object-cover" /> : (
          <div className="grid h-full w-full place-items-center p-6 text-center text-sm text-muted-foreground">
            Photo non fournie par le commerce
          </div>
        )}
      </div>
      {sources.length > 1 && (
        <div className="mt-3 grid grid-cols-5 gap-2">
          {sources.map((source, index) => (
            <button key={source.url + index} type="button" onClick={() => setActive(index)}
              className={`aspect-square overflow-hidden rounded-lg border ${index === active ? "border-primary ring-2 ring-primary/30" : "border-border"}`}
              aria-label={`Image ${index + 1}`}>
              <img src={source.url} alt={source.alt} className="h-full w-full object-cover" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
