import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { z } from "zod";
import { Search, SlidersHorizontal, X } from "lucide-react";
import { CakeCard } from "@/components/site/CakeCard";
import { getPublicCatalog } from "@/lib/catalogue.functions";
import { FiltersPanel, matches, minPrice, type Filters } from "@/components/site/ProductFilters";
import { useText } from "@/components/site/StorefrontPreferences";

const search = z.object({
  category: z.string().optional(),
  q: z.string().optional(),
  size: z.string().optional(),
  type: z.string().optional(),
  maxPrice: z.number().optional(),
  sameDay: z.boolean().optional(),
});

type S = z.infer<typeof search>;

export const Route = createFileRoute("/cakes/")({
  validateSearch: search,
  loader: () => getPublicCatalog(),
  head: () => ({
    meta: [
      { title: "Commander en ligne — INNTIME" },
      { name: "description", content: "Parcourez nos gâteaux, pâtisseries et desserts. Livraison le jour même par Uber Direct." },
      { property: "og:title", content: "Commander en ligne — INNTIME" },
      { property: "og:description", content: "Gâteaux artisanaux livrés le jour même." },
    ],
  }),
  component: CakesPage,
});

function CakesPage() {
  const { products, categories } = Route.useLoaderData();
  const t = useText();
  const sp = Route.useSearch();
  const navigate = useNavigate({ from: "/cakes" });
  const [drawer, setDrawer] = useState(false);

  const filters: Filters = {
    q: sp.q ?? "",
    category: sp.category,
    size: sp.size,
    type: sp.type,
    maxPrice: sp.maxPrice,
    sameDay: sp.sameDay,
  };

  const priceMax = useMemo(() => Math.ceil(products.reduce((a, c) => Math.max(a, minPrice(c)), 0) / 5) * 5, [products]);
  const active = categories.find((c) => c.slug === sp.category);

  const patch = (p: Partial<Filters>) =>
    navigate({
      search: (prev: S) => ({ ...prev, ...p, q: p.q !== undefined ? p.q || undefined : prev.q }),
    });

  const clear = () => navigate({ search: {} });

  const filtered = useMemo(() => products.filter((c) => matches(c, filters)), [products, filters]);

  const activeCount =
    (filters.size ? 1 : 0) + (filters.type ? 1 : 0) + (filters.maxPrice != null ? 1 : 0) + (filters.sameDay ? 1 : 0);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10">
      <div>
        <p className="text-sm text-muted-foreground">{t("Commander")}</p>
        <h1 className="mt-1 font-display text-4xl">{active ? active.name : t("Tous les produits")}</h1>
        <p className="mt-2 max-w-2xl text-sm text-muted-foreground">
          {active?.blurb || t("Produits actuellement publiés par nos commerces partenaires.")}
        </p>
      </div>

      <div className="mt-6 flex flex-wrap items-center gap-3">
        <div className="flex w-full max-w-md items-center gap-2 rounded-full border border-border bg-card px-4 py-2 shadow-card">
          <Search className="h-4 w-4 text-muted-foreground" />
          <input
            value={filters.q}
            onChange={(e) => patch({ q: e.target.value })}
            placeholder={t("Rechercher un gâteau, une saveur, une catégorie…")}
            aria-label={t("Rechercher un produit")}
            className="w-full bg-transparent py-1 text-sm outline-none placeholder:text-muted-foreground"
          />
          {filters.q && (
            <button onClick={() => patch({ q: "" })} aria-label={t("Effacer la recherche")}>
              <X className="h-4 w-4 text-muted-foreground hover:text-foreground" />
            </button>
          )}
        </div>
        <button
          type="button"
          onClick={() => setDrawer(true)}
          className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-4 py-2 text-sm font-medium md:hidden"
        >
          <SlidersHorizontal className="h-4 w-4" /> {t("Filtres")}{activeCount > 0 && ` (${activeCount})`}
        </button>
      </div>

      <div className="-mx-4 mt-6 overflow-x-auto px-4">
        <div className="flex w-max gap-2 pb-2">
          <Link
            to="/cakes"
            search={(prev: S) => ({ ...prev, category: undefined })}
            className={`whitespace-nowrap rounded-full border px-4 py-1.5 text-sm transition ${!sp.category ? "border-primary bg-primary text-primary-foreground" : "border-border bg-card hover:border-foreground/30"}`}
          >
            {t("Tout")}
          </Link>
          {categories.map((c) => (
            <Link
              key={c.slug}
              to="/cakes"
              search={(prev: S) => ({ ...prev, category: c.slug })}
              className={`whitespace-nowrap rounded-full border px-4 py-1.5 text-sm transition ${sp.category === c.slug ? "border-primary bg-primary text-primary-foreground" : "border-border bg-card hover:border-foreground/30"}`}
            >
              {c.name}
            </Link>
          ))}
        </div>
      </div>

      <div className="mt-6 grid gap-6 md:grid-cols-[240px_1fr]">
        <aside className="hidden rounded-2xl border border-border bg-card p-4 md:block md:h-fit">
          <FiltersPanel filters={filters} priceMax={priceMax} onChange={patch} onClear={clear} />
        </aside>

        <div>
          <p className="mb-3 text-xs text-muted-foreground">
            {filtered.length} {t(filtered.length === 1 ? "produit" : "produits")}
          </p>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {filtered.map((c) => (
              <CakeCard key={c.slug} cake={c} categorySlug={sp.category} />
            ))}
          </div>
          {filtered.length === 0 && (
            <div className="mt-12 text-center">
              <p className="text-sm text-muted-foreground">{t("Aucun produit actif et disponible ne correspond à cette recherche.")}</p>
              <button onClick={clear} className="mt-3 rounded-full border border-border px-4 py-2 text-sm hover:bg-muted">
                {t("Effacer les filtres")}
              </button>
            </div>
          )}
        </div>
      </div>

      {drawer && (
        <div className="fixed inset-0 z-50 md:hidden" role="dialog" aria-modal="true" aria-label={t("Filtres")}>
          <div className="absolute inset-0 bg-black/40" onClick={() => setDrawer(false)} />
          <div className="absolute inset-x-0 bottom-0 max-h-[85vh] overflow-y-auto rounded-t-3xl border-t border-border bg-background p-5">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="font-display text-xl">{t("Filtres")}</h2>
              <button onClick={() => setDrawer(false)} aria-label={t("Fermer les filtres")}>
                <X className="h-5 w-5" />
              </button>
            </div>
            <FiltersPanel filters={filters} priceMax={priceMax} onChange={patch} onClear={clear} />
            <button
              onClick={() => setDrawer(false)}
              className="mt-5 w-full rounded-full bg-primary px-4 py-3 text-sm font-semibold text-primary-foreground"
            >
              {t("Voir")} {filtered.length} {t(filtered.length === 1 ? "produit" : "produits")}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
