import { cakes, cakePriceFor, type Cake } from "@/data/mock";
import { SERVINGS_BY_SIZE, sizesForServings, type SearchConstraints } from "@/lib/search-constraints";

export type SearchHit = {
  cake: Cake;
  price: number;
  size: string;
  score: number;
  reasons: string[];
};

const FLAVOUR_WORDS: Record<string, string[]> = {
  chocolat: ["chocolat", "chocolate", "nutella", "toblerone", "brownie", "oreo", "praline", "milky", "skor", "biscoff"],
  fraise: ["strawberry", "fraise"],
  fruits: ["fruit", "berry", "bosco", "framboise", "poire", "pomme", "apple", "key lime"],
  vanille: ["vanilla", "vanille", "crepe"],
  citron: ["lemon", "citron", "limoncello", "lime"],
  caramel: ["caramel", "dulce", "skor", "turtles"],
  fromage: ["cheesecake", "fromage"],
  cafe: ["tiramisu", "cappuccino", "amaretto", "cannoli"],
  pistache: ["pistache", "pistachio"],
};

function haystack(c: Cake): string {
  return [c.name, c.slug, c.blurb, c.description ?? "", (c.seoKeywords ?? []).join(" "), c.categories.join(" ")]
    .join(" ")
    .toLowerCase();
}

/**
 * Deterministic catalogue search. All prices, sizes and availability come from
 * real catalogue data — never from a model.
 */
export function searchCatalogue(c: SearchConstraints, limit = 24): SearchHit[] {
  const wantedSizes = c.sizes.length
    ? c.sizes
    : c.servings
      ? sizesForServings(c.servings)
      : [];

  const tokens = c.query
    .toLowerCase()
    .split(/[^a-z0-9à-ÿ"]+/)
    .filter((t) => t.length > 2 && !STOPWORDS.has(t));

  const hits: SearchHit[] = [];

  for (const cake of cakes) {
    const hay = haystack(cake);

    // Hard exclusions
    if (c.exclude.some((x) => x.length > 2 && hay.includes(x.toLowerCase()))) continue;

    // Pick the best matching variant given size / budget constraints
    let variants = cake.variants;
    if (wantedSizes.length) {
      const filtered = variants.filter((v) => wantedSizes.some((s) => v.size.includes(s.replace('"', ""))));
      if (filtered.length) variants = filtered;
      else if (c.sizes.length) continue; // explicit size requested and not available
    }
    if (c.budget_max != null) {
      const affordable = variants.filter((v) => v.price <= c.budget_max!);
      if (!affordable.length) continue;
      variants = affordable;
    }
    const chosen = variants.reduce((a, b) => (a.price <= b.price ? a : b));

    if (c.same_day && !cake.sameDay) continue;

    let score = 0;
    const reasons: string[] = [];

    for (const t of tokens) if (hay.includes(t)) score += 3;

    for (const f of c.flavours) {
      const words = FLAVOUR_WORDS[f] ?? [f];
      if (words.some((w) => hay.includes(w))) {
        score += 8;
        reasons.push(f);
      }
    }
    if (c.flavours.length && score === 0) continue;

    for (const cat of c.categories) {
      if (cake.categories.includes(cat) || hay.includes(cat.replace(/-/g, " "))) score += 6;
    }
    if (c.categories.length && score === 0) continue;

    if (wantedSizes.length && wantedSizes.some((s) => chosen.size.includes(s.replace('"', "")))) {
      score += 5;
      reasons.push(`format ${chosen.size}`);
    }
    if (c.budget_max != null) score += 2;
    if (c.same_day && cake.sameDay) score += 2;
    if (cake.hasRealImage) score += 1;

    if (score <= 0 && (tokens.length || c.flavours.length)) continue;

    hits.push({ cake, price: chosen.price, size: chosen.size, score, reasons });
  }

  hits.sort((a, b) => b.score - a.score || a.price - b.price);
  return hits.slice(0, limit);
}

/** Closest alternatives when the strict search returns nothing. */
export function fallbackSuggestions(c: SearchConstraints, limit = 8): SearchHit[] {
  const relaxed: SearchConstraints = {
    ...c,
    budget_max: null,
    sizes: [],
    same_day: false,
    categories: [],
  };
  const hits = searchCatalogue(relaxed, limit);
  if (hits.length) return hits;
  return cakes.slice(0, limit).map((cake) => {
    const p = cakePriceFor(cake);
    return { cake, price: p.price, size: p.size, score: 0, reasons: [] };
  });
}

export function servingsHint(size: string): string | null {
  const range = SERVINGS_BY_SIZE[size];
  return range ? `≈ ${range[0]}–${range[1]} portions (approximatif)` : null;
}

const STOPWORDS = new Set([
  "pour","avec","dans","les","des","une","un","le","la","de","du","aux","est","que","qui","mon","ma","mes",
  "cherche","veux","voudrais","besoin","gateau","gâteau","personnes","aujourd","hui","demain","svp","stp",
  "the","for","with","and","want","need","cake","please","looking",
]);
