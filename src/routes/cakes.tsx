import { createFileRoute, Link, Outlet, useMatchRoute } from "@tanstack/react-router";
import { CakeCard } from "@/components/site/CakeCard";
import { cakes, categories, cakesInCategory } from "@/data/mock";
import { z } from "zod";
import { useMemo, useState } from "react";
import { Search } from "lucide-react";

const search = z.object({ category: z.string().optional() });

export const Route = createFileRoute("/cakes")({
  validateSearch: search,
  head: () => ({
    meta: [
      { title: "Commander en ligne — Sucré" },
      { name: "description", content: "Parcourez nos gâteaux, pâtisseries et desserts. Livraison le jour même par Uber Direct." },
      { property: "og:title", content: "Commander en ligne — Sucré" },
      { property: "og:description", content: "Gâteaux artisanaux livrés le jour même." },
    ],
  }),
  component: CakesPage,
});

function CakesPage() {
  const matchRoute = useMatchRoute();
  const { category } = Route.useSearch();
  const [q, setQ] = useState("");

  const list = category ? cakesInCategory(category) : cakes;
  const active = categories.find((c) => c.slug === category);
  const filtered = useMemo(
    () => (q ? list.filter((c) => c.name.toLowerCase().includes(q.toLowerCase())) : list),
    [list, q],
  );

  if (matchRoute({ to: "/cakes/$slug" })) return <Outlet />;

  return (
    <div className="mx-auto max-w-7xl px-4 py-10">
      <div>
        <p className="text-sm text-muted-foreground">Commander</p>
        <h1 className="mt-1 font-display text-4xl">{active ? active.name : "Tous les produits"}</h1>
        <p className="mt-2 max-w-2xl text-sm text-muted-foreground">
          {active ? active.blurb : "Tous nos gâteaux et pâtisseries disponibles à la livraison ou en cueillette."}
        </p>
      </div>

      <div className="mt-6 flex items-center gap-2 rounded-full border border-border bg-card px-4 py-2 shadow-card max-w-md">
        <Search className="h-4 w-4 text-muted-foreground" />
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Rechercher votre gâteau"
          className="w-full bg-transparent py-1 text-sm outline-none placeholder:text-muted-foreground"
        />
      </div>

      <div className="mt-6 -mx-4 overflow-x-auto px-4">
        <div className="flex w-max gap-2 pb-2">
          <Link
            to="/cakes"
            className={`whitespace-nowrap rounded-full border px-4 py-1.5 text-sm transition ${!category ? "border-primary bg-primary text-primary-foreground" : "border-border bg-card hover:border-foreground/30"}`}
          >
            Tout
          </Link>
          {categories.map((c) => (
            <Link
              key={c.slug}
              to="/cakes"
              search={{ category: c.slug }}
              className={`whitespace-nowrap rounded-full border px-4 py-1.5 text-sm transition ${category === c.slug ? "border-primary bg-primary text-primary-foreground" : "border-border bg-card hover:border-foreground/30"}`}
            >
              {c.name}
            </Link>
          ))}
        </div>
      </div>

      <div className="mt-6 grid gap-5 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
        {filtered.map((c) => <CakeCard key={c.slug} cake={c} categorySlug={category} />)}
      </div>

      {filtered.length === 0 && (
        <p className="mt-12 text-center text-sm text-muted-foreground">Aucun produit pour cette recherche.</p>
      )}
    </div>
  );
}
