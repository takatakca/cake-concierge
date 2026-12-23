import { createFileRoute, Link } from "@tanstack/react-router";
import { Heart } from "lucide-react";
import { CakeCard } from "@/components/site/CakeCard";
import { useFavorites } from "@/lib/favorites";
import { useRecentlyViewed } from "@/lib/recently-viewed";
import { getPublicCatalog } from "@/lib/catalogue.functions";

export const Route = createFileRoute("/favoris")({
  loader: () => getPublicCatalog(),
  head: () => ({
    meta: [
      { title: "Mes favoris — INNTIME" },
      { name: "description", content: "Retrouvez les produits actifs que vous avez enregistrés." },
      { property: "og:title", content: "Mes favoris — INNTIME" },
      { property: "og:description", content: "Vos produits préférés du catalogue actif." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: FavoritesPage,
});

function FavoritesPage() {
  const { products } = Route.useLoaderData();
  const { slugs, loading } = useFavorites();
  const recent = useRecentlyViewed();
  const favorites = products.filter((product) => slugs.includes(product.slug));
  const recentProducts = products.filter((product) => recent.includes(product.slug) && !slugs.includes(product.slug));

  return (
    <div className="mx-auto max-w-7xl px-4 py-12">
      <h1 className="font-display text-3xl sm:text-4xl">Mes favoris</h1>
      <p className="mt-2 text-sm text-muted-foreground">
        {loading ? "Chargement de vos favoris..." : "Vos favoris enregistrés dans votre compte ou sur cet appareil."}
      </p>

      {!loading && favorites.length === 0 ? (
        <div className="mt-8 rounded-2xl border border-dashed border-border p-10 text-center">
          <Heart className="mx-auto h-6 w-6 text-muted-foreground" />
          <p className="mt-3 text-sm text-muted-foreground">
            Aucun favori actif. Touchez le cœur sur un produit pour le garder ici.
          </p>
          <Link to="/cakes" className="mt-5 inline-flex rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground">
            Explorer le catalogue
          </Link>
        </div>
      ) : (
        <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {favorites.map((product) => <CakeCard key={product.id} cake={product} />)}
        </div>
      )}

      {recentProducts.length > 0 && (
        <>
          <h2 className="mt-14 font-display text-2xl">Consultés récemment</h2>
          <div className="mt-5 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
            {recentProducts.map((product) => <CakeCard key={product.id} cake={product} />)}
          </div>
        </>
      )}
    </div>
  );
}
