// Modifier catalog — single source of truth for both client UI and server-side
// checkout validation. Prices in CAD dollars (UI) and cents (server).

export type ModifierGroup = "coulis" | "accessoires";
export type ModifierUnit = "each" | "pack-100";

export type Modifier = {
  id: string;
  group: ModifierGroup;
  label: string;
  price: number; // dollars
  priceCents: number;
  unit: ModifierUnit;
  selectionStyle: "toggle" | "qty";
  description: string;
  seoBlurb: string;
};

export const modifiers: Modifier[] = [
  // Coulis — sweet sauces drizzled on the cake or served on the side.
  {
    id: "coulis-strawberry",
    group: "coulis",
    label: "Coulis de fraises",
    price: 5,
    priceCents: 500,
    unit: "each",
    selectionStyle: "toggle",
    description:
      "Coulis maison de fraises fraîches du Québec, lentement réduit pour concentrer le sucre naturel et la couleur rouge rubis.",
    seoBlurb: "Coulis de fraises artisanal sans colorants ni arômes artificiels.",
  },
  {
    id: "coulis-caramel",
    group: "coulis",
    label: "Coulis au caramel",
    price: 5,
    priceCents: 500,
    unit: "each",
    selectionStyle: "toggle",
    description:
      "Caramel doré au beurre salé, cuit à feu doux jusqu'à une texture nappante, parfait pour accompagner un gâteau au chocolat ou un cheesecake.",
    seoBlurb: "Sauce caramel maison au beurre salé, parfait pour accompagner vos desserts.",
  },
  {
    id: "coulis-chocolat",
    group: "coulis",
    label: "Coulis au chocolat",
    price: 5,
    priceCents: 500,
    unit: "each",
    selectionStyle: "toggle",
    description:
      "Ganache fluide au chocolat noir 64 % d'origine belge, fondante et brillante, idéale pour intensifier un gâteau aux fruits ou à la vanille.",
    seoBlurb: "Coulis au chocolat noir belge 64 % pour gâteaux et desserts.",
  },

  // Accessoires — physical add-ons shipped or packed with the cake.
  {
    id: "candle",
    group: "accessoires",
    label: "Bougies d'anniversaire",
    price: 5,
    priceCents: 500,
    unit: "each",
    selectionStyle: "qty",
    description:
      "Lot de bougies premium qui brûlent sans fumée — idéal pour photos et vidéos d'anniversaire.",
    seoBlurb: "Bougies d'anniversaire sans fumée, livrées avec votre gâteau.",
  },
  {
    id: "paper-plates",
    group: "accessoires",
    label: "Assiettes en papier",
    price: 0.5,
    priceCents: 50,
    unit: "each",
    selectionStyle: "qty",
    description:
      "Assiettes en papier compostables, robustes et élégantes, parfaites pour servir gâteau et pâtisseries lors d'événements.",
    seoBlurb: "Assiettes en papier compostables pour fêtes et célébrations.",
  },
  {
    id: "utensils-100",
    group: "accessoires",
    label: "Ustensiles (paquet de 100)",
    price: 10,
    priceCents: 1000,
    unit: "pack-100",
    selectionStyle: "qty",
    description:
      "Paquet de 100 ustensiles jetables (fourchettes ou cuillères) en plastique végétal compostable. Conçus pour servir gâteau, cheesecake et pâtisseries lors de grands événements.",
    seoBlurb: "Paquet de 100 ustensiles compostables pour servir vos desserts.",
  },
];

export function getModifier(id: string): Modifier | undefined {
  return modifiers.find((m) => m.id === id);
}

export const modifiersByGroup = {
  coulis: modifiers.filter((m) => m.group === "coulis"),
  accessoires: modifiers.filter((m) => m.group === "accessoires"),
};
