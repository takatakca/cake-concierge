/**
 * Structured search constraints shared by the AI interpreter and the
 * deterministic catalogue search. The language model NEVER returns products,
 * prices or availability — only these constraints. The application does the
 * actual lookup against the real catalogue.
 */
export type SearchConstraints = {
  query: string;
  flavours: string[];
  categories: string[];
  sizes: string[]; // e.g. ['8"']
  servings: number | null;
  budget_max: number | null;
  same_day: boolean;
  exclude: string[]; // e.g. ["chocolat"]
  occasion: string | null;
  follow_up_question: string | null;
  customer_message: string;
};

export const EMPTY_CONSTRAINTS: SearchConstraints = {
  query: "",
  flavours: [],
  categories: [],
  sizes: [],
  servings: null,
  budget_max: null,
  same_day: false,
  exclude: [],
  occasion: null,
  follow_up_question: null,
  customer_message: "",
};

/** Approximate servings per cake size — always presented as approximate. */
export const SERVINGS_BY_SIZE: Record<string, [number, number]> = {
  '6"': [6, 8],
  '8"': [10, 12],
  '10"': [16, 20],
};

export function sizesForServings(servings: number): string[] {
  const out = Object.entries(SERVINGS_BY_SIZE)
    .filter(([, [, max]]) => max >= servings)
    .map(([size]) => size);
  return out.length ? out : ['10"'];
}

/**
 * Local, dependency-free fallback interpreter. Used when AI search is
 * disabled or unavailable so the search bar always works.
 */
export function interpretLocally(query: string): SearchConstraints {
  const q = query.toLowerCase();
  const excluded = q.match(/sans ([a-zà-ÿ]+)/);
  const requested = excluded ? q.replace(excluded[0], " ") : q;
  const flavourMap: Record<string, string[]> = {
    chocolat: ["chocolat", "chocolate", "nutella", "toblerone", "brownie", "oreo"],
    fraise: ["fraise", "strawberry"],
    fruits: ["fruit", "fruits", "berry", "bosco", "framboise"],
    vanille: ["vanille", "vanilla"],
    citron: ["citron", "lemon", "limoncello", "lime"],
    caramel: ["caramel", "dulce", "skor"],
    fromage: ["cheesecake", "fromage"],
    cafe: ["café", "cafe", "tiramisu", "cappuccino", "amaretto"],
    pistache: ["pistache", "pistachio"],
  };
  const flavours: string[] = [];
  for (const [key, words] of Object.entries(flavourMap)) {
    if (words.some((w) => requested.includes(w))) flavours.push(key);
  }

  const peopleMatch = q.match(/(\d{1,3})\s*(personnes|pers|invit|convives|people|guests)/);
  const servings = peopleMatch ? Number(peopleMatch[1]) : null;

  const budgetMatch = q.match(/(\d{2,4})\s*(\$|dollars|eur)/) || q.match(/(?:moins de|max(?:imum)?|budget de)\s*(\d{2,4})/);
  const budget = budgetMatch ? Number(budgetMatch[1]) : null;

  const sizes: string[] = [];
  if (/\b6\s*(po|")/.test(q)) sizes.push('6"');
  if (/\b8\s*(po|")/.test(q)) sizes.push('8"');
  if (/\b10\s*(po|")/.test(q)) sizes.push('10"');

  const categories: string[] = [];
  if (requested.includes("cheesecake") || requested.includes("fromage")) categories.push("gateaux-fromage");
  if (requested.includes("cannoli")) categories.push("patisseries");
  if (requested.includes("croissant") || requested.includes("viennoiserie")) categories.push("viennoiseries");
  if (requested.includes("biscotti") || requested.includes("biscuit")) categories.push("biscuits-biscotti");
  if (requested.includes("pizza")) categories.push("pizza-froide");
  if (requested.includes("cupcake")) categories.push("cupcakes");

  const sameDay = /aujourd|today|jour même|jour meme|maintenant|asap/.test(q);

  return {
    ...EMPTY_CONSTRAINTS,
    query,
    flavours,
    categories,
    sizes,
    servings,
    budget_max: budget,
    same_day: sameDay,
    exclude: excluded ? [excluded[1]] : [],
    customer_message: "",
  };
}
