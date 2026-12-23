import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { Clock, Star } from "lucide-react";
import { getPublicBakeryBySlug } from "@/lib/catalogue.functions";
import { CakeCard } from "@/components/site/CakeCard";

export const Route = createFileRoute("/bakeries/$slug")({
  loader: async ({ params }) => {
    const result = await getPublicBakeryBySlug({ data: { slug: params.slug } });
    if (!result) throw notFound();
    return result;
  },
  head: ({ loaderData }) => ({
    meta: loaderData ? [
      { title: `${loaderData.bakery.name} — INNTIME` },
      { name: "description", content: loaderData.bakery.blurb || `Produits publiés par ${loaderData.bakery.name}.` },
      { property: "og:title", content: `${loaderData.bakery.name} — INNTIME` },
      { property: "og:description", content: loaderData.bakery.blurb || "" },
      ...(loaderData.bakery.cover ? [{ property: "og:image", content: loaderData.bakery.cover }] : []),
    ] : [],
  }),
  component: BakeryPage,
  notFoundComponent: () => (
    <div className="mx-auto max-w-md px-4 py-20 text-center">
      <h1 className="font-display text-3xl">Succursale introuvable</h1>
      <Link to="/bakeries" className="mt-6 inline-flex rounded-full bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground">Toutes les succursales</Link>
    </div>
  ),
});

function BakeryPage() {
  const { bakery, products } = Route.useLoaderData();
  return (
    <>
      <div className="relative h-64 w-full overflow-hidden bg-muted md:h-80">
        {bakery.cover ? (
          <img src={bakery.cover} alt={bakery.name} className="h-full w-full object-cover" />
        ) : (
          <div className="grid h-full w-full place-items-center text-sm text-muted-foreground">Photo non fournie par le commerce</div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-cocoa/70 to-transparent" />
      </div>

      <div className="mx-auto -mt-16 max-w-7xl px-4">
        <div className="rounded-3xl border border-border bg-card p-6 shadow-soft md:p-8">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <h1 className="font-display text-4xl">{bakery.name}</h1>
              <p className="mt-1 text-sm text-muted-foreground">{bakery.area || "Adresse non publiée"}</p>
            </div>
            <div className="flex flex-wrap gap-3 text-sm">
              {bakery.rating !== null && (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-secondary px-3 py-1.5">
                  <Star className="h-3.5 w-3.5 fill-primary text-primary" /> {bakery.rating.toFixed(1)}
                </span>
              )}
              <span className="inline-flex items-center gap-1.5 rounded-full bg-secondary px-3 py-1.5">
                <Clock className="h-3.5 w-3.5" /> {bakery.prepMins < 60 ? `${bakery.prepMins} min` : `${Math.round(bakery.prepMins / 60)} h`} préparation
              </span>
              {bakery.sameDay && <span className="rounded-full bg-accent px-3 py-1.5 font-medium text-accent-foreground">Livraison jour même</span>}
            </div>
          </div>
          {bakery.blurb && <p className="mt-4 max-w-2xl text-sm text-muted-foreground">{bakery.blurb}</p>}
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 py-12">
        <h2 className="font-display text-2xl">Produits — {bakery.name}</h2>
        <div className="mt-5 grid gap-5 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
          {products.map((product) => <CakeCard key={product.id} cake={product} />)}
        </div>
        {products.length === 0 && <p className="mt-10 text-sm text-muted-foreground">Aucun produit actif et disponible n'est publié pour ce commerce.</p>}
      </div>
    </>
  );
}
