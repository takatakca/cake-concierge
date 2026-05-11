import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { Clock, ShieldCheck, Truck, Star, AlertCircle } from "lucide-react";
import { useState } from "react";
import { getBakery, getCake } from "@/data/mock";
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
          { title: `${loaderData.cake.name} — Crumb` },
          { name: "description", content: loaderData.cake.blurb },
          { property: "og:title", content: `${loaderData.cake.name} — Crumb` },
          { property: "og:description", content: loaderData.cake.blurb },
          { property: "og:image", content: loaderData.cake.image },
          { name: "twitter:image", content: loaderData.cake.image },
        ]
      : [],
  }),
  component: ProductPage,
  notFoundComponent: () => (
    <div className="mx-auto max-w-md px-4 py-20 text-center">
      <h1 className="font-display text-3xl">Cake not found</h1>
      <Link to="/cakes" className="mt-6 inline-flex rounded-full bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground">Browse cakes</Link>
    </div>
  ),
});

function ProductPage() {
  const { cake } = Route.useLoaderData();
  const bakery = getBakery(cake.bakerySlug);
  const add = useCart((s) => s.add);

  const [size, setSize] = useState(cake.sizes[0]);
  const [flavour, setFlavour] = useState(cake.flavours[0]);
  const [filling, setFilling] = useState(cake.fillings[0]);
  const [candles, setCandles] = useState(false);
  const [message, setMessage] = useState("");

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 md:py-12">
      <nav className="mb-6 text-xs text-muted-foreground">
        <Link to="/cakes" className="hover:text-foreground">Cakes</Link>
        <span className="mx-1">/</span>
        <span>{cake.name}</span>
      </nav>

      <div className="grid gap-8 md:grid-cols-2 md:gap-12">
        <div>
          <div className="overflow-hidden rounded-3xl bg-muted shadow-card">
            <img src={cake.image} alt={cake.name} className="aspect-square w-full object-cover" />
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
            {cake.sameDay && <span className="rounded-full bg-accent px-2 py-1 font-medium text-accent-foreground">Same-day available</span>}
            <span className="inline-flex items-center gap-1 rounded-full bg-secondary px-2 py-1 text-secondary-foreground">
              <Clock className="h-3 w-3" /> {cake.prepMins < 60 ? `${cake.prepMins} min` : `${Math.round(cake.prepMins / 60)}h`} prep
            </span>
          </div>

          {/* Sizes */}
          <div className="mt-7">
            <p className="text-sm font-semibold">Size</p>
            <div className="mt-2 grid grid-cols-3 gap-2">
              {cake.sizes.map((s: typeof cake.sizes[number]) => (
                <button
                  key={s.label}
                  onClick={() => setSize(s)}
                  className={`rounded-xl border p-3 text-left transition ${size.label === s.label ? "border-primary bg-primary/5" : "border-border bg-card hover:border-foreground/30"}`}
                >
                  <p className="text-sm font-semibold">{s.label}</p>
                  <p className="text-xs text-muted-foreground">Serves {s.serves}</p>
                  <p className="mt-1 text-sm">${s.price}</p>
                </button>
              ))}
            </div>
          </div>

          {/* Flavour */}
          <div className="mt-6">
            <p className="text-sm font-semibold">Flavour</p>
            <div className="mt-2 flex flex-wrap gap-2">
              {cake.flavours.map((f: string) => (
                <button key={f} onClick={() => setFlavour(f)} className={`rounded-full border px-3 py-1.5 text-sm ${flavour === f ? "border-primary bg-primary/5" : "border-border bg-card"}`}>{f}</button>
              ))}
            </div>
          </div>

          {/* Filling */}
          <div className="mt-6">
            <p className="text-sm font-semibold">Filling</p>
            <div className="mt-2 flex flex-wrap gap-2">
              {cake.fillings.map((f: string) => (
                <button key={f} onClick={() => setFilling(f)} className={`rounded-full border px-3 py-1.5 text-sm ${filling === f ? "border-primary bg-primary/5" : "border-border bg-card"}`}>{f}</button>
              ))}
            </div>
          </div>

          {/* Message + candles */}
          <div className="mt-6">
            <label className="text-sm font-semibold" htmlFor="msg">Message on cake (optional)</label>
            <input
              id="msg"
              maxLength={40}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Happy birthday, Mum!"
              className="mt-2 w-full rounded-xl border border-border bg-card px-4 py-2.5 text-sm outline-none focus:border-primary"
            />
            <label className="mt-3 inline-flex items-center gap-2 text-sm">
              <input type="checkbox" checked={candles} onChange={(e) => setCandles(e.target.checked)} className="h-4 w-4 rounded accent-[oklch(0.52_0.18_12)]" />
              Add candles (+$2)
            </label>
          </div>

          {/* Allergy */}
          <div className="mt-6 flex gap-3 rounded-xl border border-border bg-secondary/50 p-4 text-xs text-muted-foreground">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <p>Contains: {cake.allergens.join(", ")}. Made in a kitchen that handles allergens.</p>
          </div>

          {/* CTA */}
          <div className="mt-8 flex items-center justify-between gap-4 rounded-2xl border border-border bg-card p-4 shadow-card">
            <div>
              <p className="text-xs text-muted-foreground">Total</p>
              <p className="font-display text-2xl">${(size.price + (candles ? 2 : 0)).toFixed(2)}</p>
              <p className="text-xs text-muted-foreground">+ delivery, calculated at checkout</p>
            </div>
            <button
              onClick={() => add({
                cakeSlug: cake.slug,
                name: cake.name,
                bakerySlug: cake.bakerySlug,
                size: `${size.label} · ${flavour} · ${filling}${candles ? " · candles" : ""}`,
                price: size.price + (candles ? 2 : 0),
                qty: 1,
                message: message || undefined,
                image: cake.image,
              })}
              className="rounded-full bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground transition hover:opacity-90"
            >
              Add to cart
            </button>
          </div>

          <ul className="mt-6 grid gap-2 text-xs text-muted-foreground sm:grid-cols-3">
            <li className="inline-flex items-center gap-1.5"><Truck className="h-3.5 w-3.5" /> Uber Direct courier</li>
            <li className="inline-flex items-center gap-1.5"><ShieldCheck className="h-3.5 w-3.5" /> Fragile-safe boxing</li>
            <li className="inline-flex items-center gap-1.5"><Clock className="h-3.5 w-3.5" /> Live tracking</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
