/**
 * Read-only search over active, database-verified merchant catalog rows.
 * NEVER substitute preview/mocked products when the production query is empty.
 */
export type VerifiedProductRow = {
  id: string;
  slug: string;
  name: string;
  bakery_id: string;
  base_price_cents: number;
  active: boolean;
};
export type VerifiedBakeryRow = {
  id: string;
  name: string;
  area: string | null;
  active: boolean;
};

export function findVerifiedProducts(
  question: string,
  products: VerifiedProductRow[],
  bakeries: VerifiedBakeryRow[],
): Array<{ slug: string; name: string; price: number }> {
  const tokens = question.toLocaleLowerCase("fr-CA")
    .split(/[^a-z0-9à-ÿ]+/).filter((token) => token.length > 3);
  if (!tokens.length) return [];
  const activeBakeryIds = new Set(
    bakeries.filter((b) => b.active && b.id).map((b) => b.id),
  );
  return products
    .filter((p) =>
      p.active && activeBakeryIds.has(p.bakery_id) &&
      p.slug.length > 0 && p.name.length > 0 &&
      Number.isSafeInteger(p.base_price_cents) && p.base_price_cents > 0 &&
      tokens.some((t) => (p.name + " " + p.slug).toLocaleLowerCase("fr-CA").includes(t)),
    )
    .slice(0, 8)
    .map((p) => ({
      slug: p.slug, name: p.name, price: p.base_price_cents / 100,
    }));
}
