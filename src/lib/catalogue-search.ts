import type { CatalogProduct } from "@/lib/catalogue.functions";
import { SERVINGS_BY_SIZE, sizesForServings, type SearchConstraints } from "@/lib/search-constraints";

export type SearchHit = {
  cake: CatalogProduct;
  price: number;
  size: string;
  score: number;
  reasons: string[];
};

const FLAVOUR_WORDS: Record<string, string[]> = {
  chocolat: ["chocolat", "chocolate", "nutella", "toblerone", "brownie", "oreo", "praline", "skor", "biscoff"],
  fraise: ["strawberry", "fraise"],
  fruits: ["fruit", "framboise", "poire", "pomme", "apple", "lime", "mangue"],
  vanille: ["vanilla", "vanille", "crêpe", "crepe"],
  citron: ["lemon", "citron", "lime"],
  caramel: ["caramel", "dulce", "skor"],
  fromage: ["cheesecake", "fromage"],
  cafe: ["tiramisu", "cappuccino", "amaretto", "cannoli"],
  pistache: ["pistache", "pistachio"],
};

function haystack(product: CatalogProduct): string {
  return [product.name, product.slug, product.blurb, product.description ?? "",
    product.categoryName ?? "", product.bakery.name].join(" ").toLowerCase();
}

function matchesSize(label: string, requested: string): boolean {
  const size = requested.replace('"', "").trim().toLowerCase();
  if (!size) return false;
  if (!/^\d+$/.test(size)) return label.toLowerCase().includes(size);
  // Compare whole measurements: 8 is not 18, 8.5 or 8,5.
  return label.match(/\d+(?:[.,]\d+)?/g)?.includes(size) ?? false;
}

/** Deterministic search over the active PostgreSQL catalogue only. */
export function searchCatalogue(c: SearchConstraints, catalogue: CatalogProduct[], limit = 24): SearchHit[] {
  const wantedSizes = c.sizes.length ? c.sizes : c.servings ? sizesForServings(c.servings) : [];
  const tokens = c.query.toLowerCase().split(/[^a-z0-9à-ÿ"]+/)
    .filter((token) => token.length > 2 && !STOPWORDS.has(token));
  const hits: SearchHit[] = [];

  for (const cake of catalogue) {
    const hay = haystack(cake);
    if (c.exclude.some((term) => term.length > 2 && hay.includes(term.toLowerCase()))) continue;

    let variants = cake.variants;
    if (wantedSizes.length) {
      const filtered = variants.filter((variant) => wantedSizes.some((size) => matchesSize(variant.size, size)));
      if (filtered.length) variants = filtered;
      else if (c.sizes.length) continue;
    }
    if (c.budget_max != null) {
      variants = variants.filter((variant) => variant.price <= c.budget_max!);
    }
    if (!variants.length) continue;
    const chosen = variants.reduce((best, variant) => best.price <= variant.price ? best : variant);
    if (c.same_day && !cake.sameDay) continue;

    const matchingFlavours = c.flavours.filter((flavour) =>
      (FLAVOUR_WORDS[flavour] ?? [flavour]).some((word) => hay.includes(word)),
    );
    if (c.flavours.length && !matchingFlavours.length) continue;
    const matchingCategories = c.categories.filter((category) =>
      cake.categories.includes(category) || hay.includes(category.replace(/-/g, " ")),
    );
    if (c.categories.length && !matchingCategories.length) continue;

    let score = matchingFlavours.length * 8 + matchingCategories.length * 6;
    const reasons = [...matchingFlavours];
    for (const token of tokens) if (hay.includes(token)) score += 3;
    if (wantedSizes.length && wantedSizes.some((size) => matchesSize(chosen.size, size))) {
      score += 5; reasons.push(`format ${chosen.size}`);
    }
    if (c.budget_max != null) score += 2;
    if (c.same_day && cake.sameDay) score += 2;
    if (score <= 0 && (tokens.length || c.flavours.length || c.categories.length)) continue;
    hits.push({ cake, price: chosen.price, size: chosen.size, score, reasons });
  }
  hits.sort((a, b) => b.score - a.score || a.price - b.price);
  return hits.slice(0, limit);
}

/** Relax price, size and same-day constraints, but never invent or substitute a product. */
export function fallbackSuggestions(c: SearchConstraints, catalogue: CatalogProduct[], limit = 8): SearchHit[] {
  return searchCatalogue({ ...c, budget_max: null, sizes: [], same_day: false, categories: [] }, catalogue, limit);
}

export function servingsHint(size: string): string | null {
  const range = SERVINGS_BY_SIZE[size];
  return range ? `≈ ${range[0]}–${range[1]} portions (approximatif)` : null;
}

const STOPWORDS = new Set([
  "pour","avec","dans","les","des","une","un","le","la","de","du","aux","est","que","qui","mon","ma","mes",
  "cherche","veux","voudrais","besoin","gateau","gâteau","personnes","aujourd","hui","svp","stp",
  "the","for","with","and","want","need","cake","please","looking",
]);
