import { cakes, cakePriceFor, type Cake } from "@/data/mock";

/**
 * Deterministic recommendation engine.
 * Every recommendation comes from real catalogue data and a stated rule.
 * The model may later phrase these, but never invents the source.
 */
export type Recommendation = {
  cake: Cake;
  price: number;
  size: string;
  reason: string;
};

function priced(cake: Cake, reason: string): Recommendation {
  const { price, size } = cakePriceFor(cake);
  return { cake, price, size, reason };
}

function byCategory(slug: string): Cake[] {
  return cakes.filter((c) => c.categories.includes(slug));
}

function flavourFamily(c: Cake): string {
  const n = `${c.name} ${c.slug}`.toLowerCase();
  if (/cheesecake|fromage/.test(n)) return "fromage";
  if (/choco|nutella|toblerone|skor|brownie|oreo|praline|milky|biscoff/.test(n)) return "chocolat";
  if (/fraise|strawberry|berry|bosco|fruit|framboise|velvet/.test(n)) return "fruits";
  if (/lemon|citron|limoncello|lime/.test(n)) return "citron";
  if (/tiramisu|cappuccino|amaretto|cannoli/.test(n)) return "cafe";
  if (/pizza/.test(n)) return "salé";
  if (/biscotti|biscuit|croissant/.test(n)) return "petits-plaisirs";
  return "vanille";
}

/** "Vous aimerez aussi" — same flavour family, same-ish size, different product. */
export function similarProducts(cake: Cake, limit = 4): Recommendation[] {
  const family = flavourFamily(cake);
  return cakes
    .filter((c) => c.slug !== cake.slug && flavourFamily(c) === family)
    .slice(0, limit)
    .map((c) => priced(c, `Même famille de saveurs que ${cake.name}`));
}

/** "Parfait avec votre commande" — complements driven by explicit rules. */
export function complements(cake: Cake, limit = 4): Recommendation[] {
  const family = flavourFamily(cake);
  const isBigCake = cake.variants.some((v) => v.size.includes('10"'));
  const out: Recommendation[] = [];

  const pick = (slugPart: string, reason: string) => {
    const found = cakes.find((c) => c.slug.includes(slugPart) && c.slug !== cake.slug);
    if (found && !out.some((r) => r.cake.slug === found.slug)) out.push(priced(found, reason));
  };

  if (family === "fromage") pick("cannoli-ricotta-6", "Se marie bien avec un gâteau au fromage");
  if (family === "cafe") pick("biscotti-mini-amande", "Parfait avec un café après le dessert");
  if (family === "chocolat") pick("biscotti-chocolate-double-trempe", "Pour prolonger le plaisir chocolaté");
  if (isBigCake) pick("6-croissants-nature", "Pratique pour un grand groupe le lendemain");
  pick("mini-cannoli-ricotta-6", "Petites bouchées à partager");

  return out.slice(0, limit);
}

/** Rail definitions built strictly from real catalogue data. */
export type Rail = { key: string; title: string; subtitle?: string; items: Cake[] };

function sizeRail(inches: string, title: string, subtitle: string): Rail {
  return {
    key: `size-${inches}`,
    title,
    subtitle,
    items: cakes.filter((c) => c.variants.some((v) => v.size.includes(inches))).slice(0, 10),
  };
}

export function contextualRails(): Rail[] {
  const rails: Rail[] = [
    {
      key: "same-day",
      title: "Livraison aujourd'hui",
      subtitle: "Produits préparés et expédiés le jour même",
      items: cakes.filter((c) => c.sameDay).slice(0, 10),
    },
    {
      key: "popular",
      title: "Les plus commandés",
      subtitle: "Nos classiques de l'atelier",
      items: cakes.filter((c) => c.hasRealImage).slice(0, 10),
    },
    sizeRail('6"', "Pour 6 à 8 personnes", "Petits groupes et soupers de famille"),
    sizeRail('8"', "Pour 10 à 12 personnes", "Le format anniversaire par excellence"),
    { key: "chocolat", title: "Chocolat", subtitle: "Intense, fondant, généreux", items: cakes.filter((c) => flavourFamily(c) === "chocolat").slice(0, 10) },
    { key: "fruits", title: "Fruits et fraîcheur", subtitle: "Légers, parfaits en fin de repas", items: cakes.filter((c) => flavourFamily(c) === "fruits").slice(0, 10) },
    { key: "cheesecakes", title: "Gâteaux au fromage", subtitle: "Crémeux, denses, irrésistibles", items: byCategory("gateaux-fromage").slice(0, 10) },
    { key: "petits", title: "Petits plaisirs", subtitle: "Cannolis, biscotti et viennoiseries", items: [...byCategory("patisseries"), ...byCategory("biscuits-biscotti"), ...byCategory("viennoiseries")].slice(0, 10) },
    { key: "fetes", title: "Fêtes et occasions", subtitle: "Pour marquer le coup", items: byCategory("gateaux-fetes").slice(0, 10) },
  ];
  // Never show an empty rail.
  return rails.filter((r) => r.items.length >= 3);
}

export function budgetRecommendations(maxPrice: number, limit = 8): Recommendation[] {
  return cakes
    .map((c) => ({ c, best: cakePriceFor(c) }))
    .filter((x) => x.best.price <= maxPrice)
    .sort((a, b) => b.best.price - a.best.price)
    .slice(0, limit)
    .map((x) => priced(x.c, `Sous ${maxPrice} $`));
}
