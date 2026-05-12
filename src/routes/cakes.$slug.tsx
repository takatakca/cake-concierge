import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { Clock, ShieldCheck, Truck, Star, AlertCircle } from "lucide-react";
import { useState } from "react";
import { cakeImage, getBakery, getCake } from "@/data/mock";
import { useCart } from "@/store/cart";

export const Route = createFileRoute("/cakes/$slug")({
  loader: ({ params }) => {
    const cake = getCake(params.slug);
    if (!cake) throw notFound();
    return { cake };
  },
  head: ({ loaderData }) => ({
    meta: loaderData
      ? [
          { title: `${loaderData.cake.name} — Sucré` },
          { name: "description", content: loaderData.cake.blurb },
          { property: "og:title", content: `${loaderData.cake.name} — Sucré` },
          { property: "og:description", content: loaderData.cake.blurb },
          ...(loaderData.cake.image
            ? [{ property: "og:image", content: loaderData.cake.image }, { name: "twitter:image", content: loaderData.cake.image }]
            : []),
        ]
      : [],
  }),
  component: ProductPage,
  notFoundComponent: () => (
    <div className="mx-auto max-w-md px-4 py-20 text-center">
      <h1 className="font-display text-3xl">Produit introuvable</h1>
      <Link to="/cakes" className="mt-6 inline-flex rounded-full bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground">Voir tous les produits</Link>
    </div>
  ),
});

const ADDONS = [
  { id: "candles", label: "Bougies", price: 2 },
  { id: "topper", label: "Topper d'anniversaire", price: 5 },
  { id: "writing", label: "Écriture supplémentaire", price: 4 },
  { id: "card", label: "Carte de souhaits", price: 3 },
  { id: "utensils", label: "Fourchettes & assiettes", price: 3 },
  { id: "gift", label: "Emballage cadeau", price: 6 },
];

function ProductPage() {
  const { cake } = Route.useLoaderData();
  const bakery = getBakery(cake.bakerySlug);
  const add = useCart((s) => s.add);

  const [variant, setVariant] = useState(cake.variants[0]);
  const [message, setMessage] = useState("");
  const [addons, setAddons] = useState<Record<string, boolean>>({});
  const [delivery, setDelivery] = useState<"pickup" | "delivery">("delivery");
  const [instructions, setInstructions] = useState("");

  const addonsTotal = ADDONS.reduce((s, a) => s + (addons[a.id] ? a.price : 0), 0);
  const total = variant.price + addonsTotal;

  const selectedAddonLabels = ADDONS.filter((a) => addons[a.id]).map((a) => a.label);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 md:py-12">
      <nav className="mb-6 text-xs text-muted-foreground">
        <Link to="/cakes" className="hover:text-foreground">Commander</Link>
        <span className="mx-1">/</span>
        <span>{cake.name}</span>
      </nav>

      <div className="grid gap-8 md:grid-cols-2 md:gap-12">
        <div>
          <div className="overflow-hidden rounded-3xl bg-muted shadow-card">
            <img src={cakeImage(cake)} alt={cake.name} className="aspect-square w-full object-cover" />
          </div>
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

          {/* Add-ons */}
          <div className="mt-6">
            <p className="text-sm font-semibold">Extras</p>
            <div className="mt-2 grid grid-cols-2 gap-2">
              {ADDONS.map((a) => (
                <label key={a.id} className={`flex cursor-pointer items-center justify-between gap-2 rounded-xl border px-3 py-2 text-sm transition ${addons[a.id] ? "border-primary bg-primary/5" : "border-border bg-card"}`}>
                  <span className="inline-flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={!!addons[a.id]}
                      onChange={(e) => setAddons((p) => ({ ...p, [a.id]: e.target.checked }))}
                      className="h-4 w-4 rounded accent-[oklch(0.52_0.18_12)]"
                    />
                    {a.label}
                  </span>
                  <span className="text-xs text-muted-foreground">+ {a.price.toFixed(2)} $</span>
                </label>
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
                cakeSlug: cake.slug,
                name: cake.name,
                bakerySlug: cake.bakerySlug,
                size: `${variant.size}${selectedAddonLabels.length ? " · " + selectedAddonLabels.join(", ") : ""}${delivery === "pickup" ? " · cueillette" : ""}`,
                price: total,
                qty: 1,
                message: message || undefined,
                image: cakeImage(cake),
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
    </div>
  );
}
