import type { CatalogProduct } from "@/lib/catalogue.functions";

export type Recommendation = {
  cake: CatalogProduct;
  price: number;
  size: string;
  reason: string;
};

function minimumVariant(product: CatalogProduct) {
  return [...product.variants].sort((a, b) => a.price - b.price)[0];
}

/** Recommendations are calculated only from the active PostgreSQL catalog passed by the caller. */
export function similarProducts(
  product: CatalogProduct,
  catalogue: CatalogProduct[],
  limit = 4,
): Recommendation[] {
  const category = product.categories[0];
  const price = minimumVariant(product)?.price ?? 0;
  return catalogue
    .filter((candidate) => candidate.id !== product.id)
    .filter((candidate) => category ? candidate.categories.includes(category) : candidate.bakeryId === product.bakeryId)
    .map((candidate) => ({ cake: candidate, variant: minimumVariant(candidate) }))
    .filter((item) => item.variant)
    .sort((a, b) => Math.abs(a.variant!.price - price) - Math.abs(b.variant!.price - price))
    .slice(0, limit)
    .map((item) => ({
      cake: item.cake, price: item.variant!.price, size: item.variant!.size,
      reason: category ? "Autres produits de cette catégorie" : "Autres produits du même commerce",
    }));
}

/** Complements never invent pairings: show other live products from the same merchant. */
export function complements(
  product: CatalogProduct,
  catalogue: CatalogProduct[],
  limit = 4,
): Recommendation[] {
  return catalogue
    .filter((candidate) => candidate.id !== product.id && candidate.bakeryId === product.bakeryId)
    .filter((candidate) => !product.categories.some((category) => candidate.categories.includes(category)))
    .map((candidate) => ({ cake: candidate, variant: minimumVariant(candidate) }))
    .filter((item) => item.variant)
    .slice(0, limit)
    .map((item) => ({
      cake: item.cake, price: item.variant!.price, size: item.variant!.size,
      reason: "Autres produits actuellement publiés par ce commerce",
    }));
}

export type Rail = { key: string; title: string; subtitle?: string; items: CatalogProduct[] };

export function contextualRails(catalogue: CatalogProduct[]): Rail[] {
  const sameDay = catalogue.filter((product) => product.sameDay).slice(0, 10);
  const categories = [...new Set(catalogue.flatMap((product) => product.categories))];
  const rails: Rail[] = [];
  if (sameDay.length >= 3) {
    rails.push({ key: "same-day", title: "Livraison aujourd'hui", subtitle: "Produits actifs avec service jour même confirmé par le commerce", items: sameDay });
  }
  for (const category of categories) {
    const items = catalogue.filter((product) => product.categories.includes(category)).slice(0, 10);
    if (items.length >= 3) {
      rails.push({ key: `category-${category}`, title: items[0].categoryName ?? category, items });
    }
  }
  return rails;
}

export function budgetRecommendations(
  catalogue: CatalogProduct[],
  maxPrice: number,
  limit = 8,
): Recommendation[] {
  return catalogue
    .map((cake) => ({ cake, variant: minimumVariant(cake) }))
    .filter((item) => item.variant && item.variant.price <= maxPrice)
    .sort((a, b) => b.variant!.price - a.variant!.price)
    .slice(0, limit)
    .map((item) => ({
      cake: item.cake, price: item.variant!.price, size: item.variant!.size,
      reason: `Prix affiché inférieur ou égal à ${maxPrice.toFixed(2)} $`,
    }));
}
