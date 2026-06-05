import heroCake from "@/assets/hero-cake.jpg";
import chocolate from "@/assets/cake-chocolate.jpg";
import wedding from "@/assets/cake-wedding.jpg";
import birthday from "@/assets/cake-birthday.jpg";
import cheesecake from "@/assets/cake-cheesecake.jpg";
import cupcakes from "@/assets/cake-cupcakes.jpg";
import fruit from "@/assets/cake-fruit.jpg";
import vegan from "@/assets/cake-vegan.jpg";

export const HERO_IMAGE = heroCake;

// Inline SVG placeholder used when a product has no photo yet.
export const PLACEHOLDER_IMAGE =
  "data:image/svg+xml;utf8," +
  encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 400 400'>
  <defs><linearGradient id='g' x1='0' x2='0' y1='0' y2='1'>
    <stop offset='0' stop-color='%23F5D7B0'/><stop offset='1' stop-color='%23EFC58F'/>
  </linearGradient></defs>
  <rect width='400' height='400' fill='url(%23g)'/>
  <g fill='%23ffffff' opacity='0.55'>
    <rect x='110' y='220' width='180' height='110' rx='10'/>
    <path d='M110 230 q90 -40 180 0 v10 h-180 z'/>
    <rect x='190' y='150' width='6' height='70' rx='2'/>
    <rect x='205' y='160' width='6' height='60' rx='2'/>
    <rect x='220' y='150' width='6' height='70' rx='2'/>
    <circle cx='193' cy='148' r='5' fill='%23FFC971'/>
    <circle cx='208' cy='158' r='5' fill='%23FFC971'/>
    <circle cx='223' cy='148' r='5' fill='%23FFC971'/>
  </g>
</svg>`);

export type Category = {
  slug: string;
  name: string;
  blurb: string;
  image: string;
};

export const categories: Category[] = [
  { slug: "gateaux-6", name: 'Gâteaux 6"', blurb: "Pour 6 à 8 personnes.", image: birthday },
  { slug: "gateaux-8", name: 'Gâteaux 8"', blurb: "Pour 10 à 12 personnes.", image: chocolate },
  { slug: "gateaux-10", name: 'Gâteaux 10"', blurb: "Pour 16 à 20 personnes.", image: heroCake },
  { slug: "gateaux-fromage", name: "Gâteaux au fromage", blurb: "Crémeux, riches, classiques.", image: cheesecake },
  { slug: "gateaux-fromage-10", name: 'Gâteaux au fromage 10"', blurb: "Format familial.", image: cheesecake },
  { slug: "patisseries", name: "Pâtisseries", blurb: "Cannolis, lobster tails, et plus.", image: fruit },
  { slug: "viennoiseries", name: "Viennoiseries", blurb: "Croissants et brioches du matin.", image: cupcakes },
  { slug: "cupcakes", name: "Cupcakes", blurb: "Petites bouchées de bonheur.", image: cupcakes },
  { slug: "biscuits-biscotti", name: "Biscuits & Biscotti", blurb: "Croquants à tremper dans le café.", image: vegan },
  { slug: "pizza-froide", name: "Pizza Froide", blurb: "Style italien, prête à servir.", image: fruit },
  { slug: "gateaux-fetes", name: "Gâteaux des fêtes", blurb: "Pour les grandes occasions.", image: wedding },
  { slug: "fete-meres", name: "Fête des Mères 2026", blurb: "Catalogue spécial Fête des Mères.", image: heroCake },
  { slug: "fete-peres", name: "Fête des Pères", blurb: "Pour gâter Papa.", image: chocolate },
  { slug: "signature", name: "Signature Creations", blurb: "Nos créations exclusives.", image: wedding },
  { slug: "pain", name: "Pain", blurb: "Pains artisanaux frais.", image: cupcakes },
  { slug: "sauces", name: "Sauces & Marinades", blurb: "Maison, prêtes à emporter.", image: vegan },
];

export type Bakery = {
  slug: string;
  name: string;
  area: string;
  rating: number;
  reviews: number;
  prepMins: number;
  sameDay: boolean;
  cover: string;
  blurb: string;
};

export const bakeries: Bakery[] = [
  { slug: "atelier-sucre-montreal", name: "Atelier Sucré — Montréal", area: "Saint-Léonard, QC", rating: 4.9, reviews: 1284, prepMins: 90, sameDay: true, cover: heroCake, blurb: "Pâtisserie artisanale italienne — gâteaux, cheesecakes et viennoiseries." },
  { slug: "atelier-sucre-rdp", name: "Atelier Sucré — RDP", area: "Rivière-des-Prairies, QC", rating: 4.8, reviews: 612, prepMins: 75, sameDay: true, cover: chocolate, blurb: "Notre succursale de l'est, spécialisée en gâteaux personnalisés." },
  { slug: "atelier-sucre-laval", name: "Atelier Sucré — Laval", area: "Laval, QC", rating: 4.8, reviews: 488, prepMins: 90, sameDay: true, cover: cheesecake, blurb: "Pâtisseries fines et gâteaux d'événements." },
];

// A product can have multiple sizes (variants). Each size is its own SKU/price.
export type Variant = { size: string; price: number; categorySlug?: string };
export type Cake = {
  slug: string;
  name: string;
  bakerySlug: string;
  // Categories this product appears in (besides any size-derived ones).
  categories: string[];
  image?: string; // optional; placeholder used if missing
  blurb: string;
  description?: string; // long-form, SEO + LLM ready
  seoKeywords?: string[];
  prepMins: number;
  sameDay: boolean;
  variants: Variant[]; // at least one
  flavours?: string[];
  fillings?: string[];
  allergens?: string[];
};

const DEFAULT_BAKERY = "atelier-sucre-montreal";

// Helpers
const mk = (
  slug: string,
  name: string,
  variants: Variant[],
  categories: string[],
  opts: Partial<Cake> = {},
): Cake => ({
  slug,
  name,
  bakerySlug: DEFAULT_BAKERY,
  categories,
  variants,
  blurb:
    opts.blurb ??
    "Préparé à la main par nos pâtissiers avec des ingrédients frais. Disponible pour livraison le jour même.",
  description: opts.description,
  seoKeywords: opts.seoKeywords,
  prepMins: opts.prepMins ?? 90,
  sameDay: opts.sameDay ?? true,
  flavours: opts.flavours,
  fillings: opts.fillings,
  allergens: opts.allergens ?? ["Blé", "Produits laitiers", "Œufs"],
  image: opts.image,
});

// Bump every variant price by +$25 across an array of cakes (used to reprice
// the entire gateaux + cheesecakes catalogue without rewriting each line).
function reprice(cakes: Cake[], delta: number): Cake[] {
  return cakes.map((c) => ({
    ...c,
    variants: c.variants.map((v) => ({ ...v, price: v.price + delta })),
  }));
}

// Generate a long-form, SEO-friendly French description from product name.
// Picks a template family by keywords in the name. Used as a fallback when
// no explicit description was authored.
function autoDescription(name: string): string {
  const n = name.toLowerCase();
  const base = `Notre ${name} est confectionné à la main chaque matin dans notre atelier de Saint-Léonard à Montréal, à partir d'ingrédients frais sélectionnés auprès de fournisseurs locaux.`;
  if (n.includes("cheesecake") || n.includes("fromage"))
    return `${base} Une base de biscuit beurré supporte un appareil au fromage à la crème onctueux et soyeux, cuit lentement pour une texture dense mais aérienne. Garniture et glaçage assemblés à la commande pour préserver fraîcheur et brillance. Livraison le jour même à Montréal, Laval et la Rive-Nord par Uber Direct, dans une boîte fragile maintenue droite tout au long du trajet.`;
  if (n.includes("chocolat") || n.includes("chocolate") || n.includes("nutella") || n.includes("toblerone") || n.includes("skor") || n.includes("praline") || n.includes("brownie") || n.includes("hazelnut") || n.includes("milky"))
    return `${base} Couches généreuses de génoise et de mousse au chocolat noir et au lait belge, équilibrées par un coeur fondant et une finition croquante. Idéal pour anniversaires, célébrations corporatives et moments gourmands. Livraison le jour même à Montréal, Laval et la Rive-Nord, conservé au frais et transporté droit.`;
  if (n.includes("fruit") || n.includes("berry") || n.includes("strawberry") || n.includes("fraise") || n.includes("velvet") || n.includes("limoncello") || n.includes("lemon") || n.includes("citron") || n.includes("bosco"))
    return `${base} Composition fruitée alliant biscuit moelleux, crème légère à la vanille de Madagascar et fruits frais de saison. Texture aérienne, acidité maîtrisée, parfait pour anniversaires d'été, baby showers et brunchs. Livraison le jour même à Montréal et environs par Uber Direct.`;
  if (n.includes("tiramisu") || n.includes("cappuccino") || n.includes("amaretto") || n.includes("cannoli"))
    return `${base} Inspiration italienne classique : biscuits imbibés de café espresso, crème mascarpone fouettée à la main et fine couche de cacao amer. Texture aérienne, équilibre parfait entre amertume et douceur. Idéal après un repas familial ou pour clôturer un événement corporatif. Livraison le jour même à Montréal.`;
  if (n.includes("vanille") || n.includes("vanilla") || n.includes("crepe") || n.includes("dulce") || n.includes("carrot") || n.includes("carotte"))
    return `${base} Saveurs réconfortantes et textures généreuses, assemblées à la commande pour livraison le jour même à Montréal, Laval et la Rive-Nord. Servir frais, sorti du frigo 15 minutes avant dégustation pour des arômes optimaux.`;
  if (n.includes("pizza"))
    return `${base} Pâte fine cuite à haute température puis garnie à froid à la commande pour livraison le jour même — parfaite pour réunions, lunchs corporatifs ou réceptions à la maison.`;
  if (n.includes("croissant") || n.includes("viennoiserie"))
    return `${base} Viennoiseries pur beurre, levées toute la nuit et cuites au four à sole pour une texture feuilletée caractéristique. Livrées encore tièdes le matin sur demande.`;
  if (n.includes("biscotti") || n.includes("biscuit"))
    return `${base} Double cuisson traditionnelle italienne, texture croquante parfaite pour tremper dans un café espresso ou un vin doux. Conservation longue, idéal en cadeau gourmand.`;
  return `${base} Recette signature combinant ingrédients frais et techniques artisanales. Texture, saveur et présentation soignées pour anniversaires, célébrations et événements professionnels. Livraison le jour même à Montréal, Laval et la Rive-Nord par Uber Direct, dans une boîte fragile maintenue droite.`;
}

function autoKeywords(name: string): string[] {
  return [
    name.toLowerCase(),
    `${name.toLowerCase()} montréal`,
    `${name.toLowerCase()} livraison`,
    "gâteau livraison jour même",
    "pâtisserie italienne Montréal",
    "commande en ligne gâteau",
  ];
}

function enrich(cakes: Cake[]): Cake[] {
  return cakes.map((c) => ({
    ...c,
    description: c.description ?? autoDescription(c.name),
    seoKeywords: c.seoKeywords ?? autoKeywords(c.name),
  }));
}


// Cake (gâteaux) products with size variants. They appear in their size categories.
const cakeProducts: Cake[] = [
  // Strong multi-size canonical products
  mk("amaretto", "Amaretto", [{ size: '8"', price: 40 }, { size: '10"', price: 50 }], ["gateaux-8", "gateaux-10"], { image: heroCake }),
  mk("cannoli-misu", "Cannoli-misu", [{ size: '8"', price: 44 }, { size: '10"', price: 54 }], ["gateaux-8", "gateaux-10"]),
  mk("cappuccino", "Cappuccino", [{ size: '8"', price: 40 }, { size: '10"', price: 50 }], ["gateaux-8", "gateaux-10"]),
  mk("carrot", "Carrot", [{ size: '8"', price: 40 }, { size: '10"', price: 50 }], ["gateaux-8", "gateaux-10"]),
  mk("chocolate-hazelnut-crunch", "Chocolate Hazelnut Crunch", [{ size: '8"', price: 40 }, { size: '10"', price: 50 }], ["gateaux-8", "gateaux-10"]),
  mk("death-by-chocolate", "Death by Chocolate", [{ size: '8"', price: 40 }, { size: '10"', price: 50 }], ["gateaux-8", "gateaux-10"], { image: chocolate }),
  mk("dulce-de-leche", "Dulce de Leche", [{ size: '8"', price: 40 }, { size: '10"', price: 50 }], ["gateaux-8", "gateaux-10"]),
  mk("explosion-chocolat-praline", "Explosion Chocolat Praline", [{ size: '6"', price: 30 }, { size: '8"', price: 40 }, { size: '10"', price: 50 }], ["gateaux-6", "gateaux-8", "gateaux-10"]),
  mk("fruiti-di-bosco", "Fruiti Di Bosco", [{ size: '8"', price: 40 }, { size: '10"', price: 50 }], ["gateaux-8", "gateaux-10"], { image: fruit }),
  mk("heavenly-berry", "Heavenly Berry", [{ size: '8"', price: 40 }, { size: '10"', price: 50 }], ["gateaux-8", "gateaux-10"], { image: fruit }),
  mk("hugs-kisses", "Hugs & Kisses", [{ size: '8"', price: 40 }, { size: '10"', price: 50 }], ["gateaux-8", "gateaux-10"]),
  mk("tiramisu", "Tiramisu", [{ size: '6"', price: 30 }, { size: '8"', price: 40 }, { size: '10"', price: 50 }], ["gateaux-6", "gateaux-8", "gateaux-10"]),
  mk("toblerone", "Toblerone", [{ size: '8"', price: 40 }, { size: '10"', price: 50 }], ["gateaux-8", "gateaux-10"], { image: chocolate }),
  mk("triple-chocolate", "Triple Chocolate", [{ size: '8"', price: 40 }, { size: '10"', price: 50 }], ["gateaux-8", "gateaux-10"], { image: chocolate }),
  mk("vanilla", "Vanilla", [{ size: '8"', price: 40 }, { size: '10"', price: 50 }], ["gateaux-8", "gateaux-10"]),
  mk("vanilla-crepe", "Vanilla Crepe", [{ size: '6"', price: 30 }, { size: '8"', price: 40 }, { size: '10"', price: 50 }], ["gateaux-6", "gateaux-8", "gateaux-10"]),
  mk("nutella-crepe", "Nutella Crepe", [{ size: '6"', price: 30 }, { size: '8"', price: 40 }, { size: '10"', price: 50 }], ["gateaux-6", "gateaux-8", "gateaux-10"]),
  mk("white-chocolate-brownie", "White Chocolate Brownie", [{ size: '6"', price: 30 }, { size: '8"', price: 40 }, { size: '10"', price: 50 }], ["gateaux-6", "gateaux-8", "gateaux-10"]),
  mk("red-velvet-mascarpone", "Red Velvet Mascarpone", [{ size: '6"', price: 30 }, { size: '8"', price: 40 }, { size: '10"', price: 50 }], ["gateaux-6", "gateaux-8", "gateaux-10"]),
  mk("red-velvet-cream-cheese", "Red Velvet Cream Cheese", [{ size: '8"', price: 40 }, { size: '10"', price: 50 }], ["gateaux-8", "gateaux-10"]),
  mk("strawberry-shortcake", "Strawberry Shortcake", [{ size: '6"', price: 30 }, { size: '8"', price: 40 }, { size: '10"', price: 50 }], ["gateaux-6", "gateaux-8", "gateaux-10"], { image: fruit }),
  mk("shortcake-citron-framboises", "Shortcake Citron Framboises", [{ size: '6"', price: 30 }, { size: '8"', price: 40 }, { size: '10"', price: 50 }], ["gateaux-6", "gateaux-8", "gateaux-10"]),
  mk("skor", "Skor", [{ size: '8"', price: 40 }, { size: '10"', price: 50 }], ["gateaux-8", "gateaux-10"]),
  mk("strawberry-mascarpone", "Strawberry Mascarpone", [{ size: '8"', price: 40 }, { size: '10"', price: 50 }], ["gateaux-8", "gateaux-10"]),
  mk("milky-way", "Milky Way", [{ size: '8"', price: 40 }, { size: '10"', price: 50 }], ["gateaux-8", "gateaux-10"]),
  mk("oreo", "Oreo", [{ size: '6"', price: 30 }, { size: '8"', price: 40 }, { size: '10"', price: 50 }], ["gateaux-6", "gateaux-8", "gateaux-10"]),
  mk("lemon", "Lemon", [{ size: '8"', price: 40 }, { size: '10"', price: 50 }], ["gateaux-8", "gateaux-10"]),
  mk("limoncello", "Limoncello", [{ size: '8"', price: 40 }, { size: '10"', price: 50 }], ["gateaux-8", "gateaux-10"]),
  mk("limoncello-fruiti-di-bosco", "Limoncello Fruiti Di Bosco", [{ size: '8"', price: 40 }, { size: '10"', price: 50 }], ["gateaux-8", "gateaux-10"]),
  mk("chocolate-ricotta", "Chocolate Ricotta", [{ size: '10"', price: 50 }], ["gateaux-10"]),
  mk("fruit-cake", "Fruit Cake", [{ size: '10"', price: 50 }], ["gateaux-10"], { image: fruit }),
  mk("velour-rouge-fruits-champs", "Velour Rouge Fruits Des Champs", [{ size: '8"', price: 40 }], ["gateaux-8"]),

  // 8" only / specialty
  mk("8-hugs-kisses", '8" Hugs & Kisses', [{ size: '8"', price: 40 }], ["gateaux-8"]),
  mk("gateau-carottes-caramel", "Gâteau aux carottes au caramel", [{ size: '8"', price: 40 }], ["gateaux-8", "gateaux-fetes"]),
  mk("gateau-biscoff", "Gateau Biscoff", [{ size: '8"', price: 40 }], ["gateaux-8", "gateaux-fetes"]),
  mk("gateau-boston", "Gateau Boston Cake", [{ size: '8"', price: 40 }], ["gateaux-8"]),
  mk("gateau-chocolat-pistaches", "Gateau Chocolat et Pistaches", [{ size: '8"', price: 40 }], ["gateaux-8", "gateaux-fetes"]),

  // 6" only
  mk("6po-red-velvet-fromage", "6po Red Velvet Fromage Creme", [{ size: '6"', price: 30 }], ["gateaux-6"]),
  mk("6po-crepe-vanille", "6po Crepe Vanille", [{ size: '6"', price: 30 }], ["gateaux-6"]),
  mk("6po-gateau-fruits", "6po Gateau Fruits", [{ size: '6"', price: 30 }], ["gateaux-6"], { image: fruit }),
  mk("gateau-fromage-6-fraises", "Gateau Fromage 6po Fraises", [{ size: '6"', price: 30 }], ["gateaux-6", "gateaux-fromage"]),

  // Holiday/standalone
  mk("gateau-citron-noix-coco", "Gâteau au citron et à la noix de coco", [{ size: '8"', price: 40 }], ["gateaux-fetes", "fete-meres"]),
  mk("gateau-fromage-choco-blanc-framboise", "Gâteau au fromage au chocolat blanc et à la framboise", [{ size: '10"', price: 50 }], ["gateaux-fromage", "gateaux-fetes", "fete-meres"]),
  mk("gateau-fromage-biscoff", "Gâteau au fromage Biscoff", [{ size: '10"', price: 50 }], ["gateaux-fromage", "gateaux-fetes", "fete-meres"]),
  mk("gateau-diplomatico", "Gâteau Diplomatico", [{ size: '8"', price: 40 }], ["gateaux-fetes"]),
  mk("gateau-poires-vanille", "Gâteau aux poires et à la vanille", [{ size: '8"', price: 45 }], ["gateaux-fetes", "fete-meres"]),
  mk("tour-fraises-fete-meres", "Tour de fraises Fête des Mères", [{ size: "Spécial", price: 90 }], ["fete-meres", "signature"], { image: fruit }),
  mk("cupcakes-limonade-framboises-6", "Cupcakes Limonade Framboises (6)", [{ size: "Boîte de 6", price: 21 }], ["cupcakes", "fete-meres"], { image: cupcakes }),
];

// Cheesecakes 10" — full catalogue
const cheesecake10: Cake[] = [
  ["10-turtles-fromage", '10" Turtles Fromage'],
  ["amaretto-cheesecake", "Amaretto Cheesecake"],
  ["apple-caramel-cheesecake", "Apple Caramel Cheesecake"],
  ["baileys-cheesecake", "Baileys Cheesecake"],
  ["brownie-cheesecake", "Brownie Cheesecake"],
  ["chocolate-cheesecake", "Chocolate Cheesecake"],
  ["chocolate-explosion-praline-fromage", "Chocolate Explosion Praline Fromage"],
  ["cookie-dough-cheesecake", "Cookie Dough Cheesecake"],
  ["dulce-de-leche-cheesecake", "Dulce de Leche cheesecake"],
  ["key-lime-cheesecake", "Key Lime cheesecake"],
  ["marble-cheesecake", "Marble cheesecake"],
  ["oreo-cheesecake", "Oreo Cheesecake"],
  ["strawberry-cheesecake-10", 'Strawberry Cheesecake 10"'],
  ["white-chocolate-cheesecake", "White Chocolate cheesecake"],
].map(([slug, name]) =>
  mk(slug, name, [{ size: '10"', price: 50 }], ["gateaux-fromage-10", "gateaux-fromage"], { image: cheesecake }),
);

// Pâtisseries
const patisseries: Cake[] = [
  mk("6-nutella-horns", "6 Nutella horns", [{ size: "Boîte", price: 16 }], ["patisseries", "biscuits-biscotti"]),
  mk("cannoli-ricotta-12", "Cannoli Ricotta (1dz)", [{ size: "12 unités", price: 50 }], ["patisseries"]),
  mk("cannoli-ricotta-6", "Cannoli Ricotta (6)", [{ size: "6 unités", price: 28 }], ["patisseries"]),
  mk("lobstertail-creme-chantilly-6", "Lobstertail Crème Chantilly (6)", [{ size: "6 unités", price: 36 }], ["patisseries"]),
  mk("mini-cannoli-ricotta-6", "Mini Cannoli Ricotta (6)", [{ size: "6 unités", price: 14 }], ["patisseries"]),
];

// Viennoiseries
const viennoiseries: Cake[] = [
  mk("6-croissants-nature", "6 Croissants Nature", [{ size: "6 unités", price: 12 }], ["viennoiseries"]),
];

// Pizza Froide
const pizza: Cake[] = [
  mk("pizza-blanche-complet", "Pizza Blanche Complet", [{ size: "Complet", price: 22 }], ["pizza-froide"]),
  mk("pizza-blanche-coupe-plateau", "Pizza Blanche Complet Coupé sur Plateau", [{ size: "Plateau", price: 30 }], ["pizza-froide"]),
  mk("pizza-tomate-complet", "Pizza Tomate Complet", [{ size: "Complet", price: 22 }], ["pizza-froide"]),
  mk("pizza-tomate-coupe-plateau", "Pizza Tomate Complet Coupé sur un plateau", [{ size: "Plateau", price: 30 }], ["pizza-froide"]),
  mk("pizza-tomates-fromage-complet", "Pizza Tomates Fromage Complet", [{ size: "Complet", price: 26 }], ["pizza-froide"]),
];

// Biscuits & Biscotti
const biscuits: Cake[] = [
  mk("biscotti-chocolate-double-trempe", "Biscotti Chocolate Double Trempé", [{ size: "Sac", price: 12 }], ["biscuits-biscotti"]),
  mk("biscotti-mini-amande", "Biscotti mini à l'amande", [{ size: "Sac", price: 9.5 }], ["biscuits-biscotti"]),
  mk("biscotti-mini-chocolat", "Biscotti Mini Chocolat", [{ size: "Sac", price: 9.5 }], ["biscuits-biscotti"]),
  mk("biscotti-mini-marbre", "Biscotti mini marbré", [{ size: "Sac", price: 9.5 }], ["biscuits-biscotti"]),
  mk("biscotti-mini-pistache-citron", "Biscotti Mini Pistache Citron", [{ size: "Sac", price: 9.5 }], ["biscuits-biscotti"]),
  mk("nutella-biscuits-304g", "Nutella Biscuits 304g", [{ size: "304g", price: 8.95 }], ["biscuits-biscotti"]),
];

// Final catalogue: cakes + cheesecakes are repriced by +$25 (latest pricing
// update). Pastries, viennoiseries, pizza and biscotti keep their original
// pricing. Every product is enriched with an SEO/LLM-ready description and
// keyword list (uses an authored description when present, falls back to a
// template by product family).
export const cakes: Cake[] = [
  ...enrich(reprice(cakeProducts, 25)),
  ...enrich(reprice(cheesecake10, 25)),
  ...enrich(patisseries),
  ...enrich(viennoiseries),
  ...enrich(pizza),
  ...enrich(biscuits),
];


export const reviews = [
  { name: "Amélie R.", text: "Le gâteau est arrivé en moins de deux heures et était identique à la photo. Sauvé l'anniversaire de maman !", rating: 5 },
  { name: "Jordan T.", text: "Le livreur Uber a gardé la boîte droite tout le long. Suivi en direct du début à la fin.", rating: 5 },
  { name: "Priya K.", text: "Emballage soigné, gâteau magnifique, zéro stress. La pâtisserie a répondu rapidement.", rating: 5 },
];

export function getCake(slug: string) {
  return cakes.find((c) => c.slug === slug);
}
export function getBakery(slug: string) {
  return bakeries.find((b) => b.slug === slug);
}
export function cakesForBakery(slug: string) {
  return cakes.filter((c) => c.bakerySlug === slug);
}
export function cakesInCategory(slug: string) {
  return cakes.filter((c) => c.categories.includes(slug));
}
// Pick the best available real photo for a product. Prefer an explicit
// image, otherwise infer from the product name + categories so every card
// shows a representative cake photo instead of the SVG placeholder.
export function cakeImage(c: Cake): string {
  if (c.image) return c.image;
  const n = c.name.toLowerCase();
  const cats = c.categories.join(" ");
  if (/cheesecake|fromage/.test(n) || /fromage/.test(cats)) return cheesecake;
  if (/chocolat|chocolate|nutella|toblerone|skor|brownie|hazelnut|praline|milky|oreo|biscoff|tiramisu|cappuccino|amaretto|baileys|dulce|turtle|cookie/.test(n))
    return chocolate;
  if (/fruit|berry|fraise|strawberry|bosco|lemon|citron|limoncello|key lime|apple|poire|velvet|raspberry|framboise|coco|carrot|carotte/.test(n))
    return fruit;
  if (/cupcake/.test(n) || /cupcakes/.test(cats)) return cupcakes;
  if (/croissant|viennoiserie|horn|cannoli|lobstertail/.test(n) || /viennoiseries|patisseries/.test(cats)) return cupcakes;
  if (/biscotti|biscuit/.test(n) || /biscuits/.test(cats)) return vegan;
  if (/pizza/.test(n)) return fruit;
  if (/wedding|mariage|fete|signature|tour /.test(n) || /signature|gateaux-fetes|fete-/.test(cats)) return wedding;
  if (/vanilla|vanille|crepe/.test(n)) return birthday;
  return birthday;
}
// Legacy export kept for compatibility — no longer used as a visible fallback.
export { PLACEHOLDER_IMAGE as _PLACEHOLDER_IMAGE };
export function cakePriceFor(c: Cake, categorySlug?: string) {
  // If browsing inside a size category, prefer that size's price.
  if (categorySlug) {
    const sizeMatch = c.variants.find((v) => {
      if (categorySlug === "gateaux-6") return v.size.includes('6"');
      if (categorySlug === "gateaux-8") return v.size.includes('8"');
      if (categorySlug === "gateaux-10" || categorySlug === "gateaux-fromage-10") return v.size.includes('10"');
      return false;
    });
    if (sizeMatch) return { price: sizeMatch.price, size: sizeMatch.size };
  }
  const min = c.variants.reduce((a, b) => (a.price <= b.price ? a : b));
  return { price: min.price, size: min.size };
}
