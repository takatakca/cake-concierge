export type PublicStockVariant = {
  active: boolean;
  stock_status: string | null;
  stock_quantity: number | null;
  manage_stock: boolean;
};

export function isPublicStockVariantAvailable(variant: PublicStockVariant): boolean {
  if (!variant.active) return false;
  if (variant.stock_status === "onbackorder") return true;
  if (variant.stock_status !== "instock") return false;
  if (!variant.manage_stock) return true;
  return Number.isSafeInteger(variant.stock_quantity)
    && variant.stock_quantity !== null
    && variant.stock_quantity > 0;
}

export type SchemaOfferAvailability =
  | "https://schema.org/InStock"
  | "https://schema.org/BackOrder"
  | "https://schema.org/OutOfStock";

export function schemaOfferAvailability(
  variants: ReadonlyArray<{ stockStatus: string | null }>,
): SchemaOfferAvailability {
  if (variants.length === 0) return "https://schema.org/OutOfStock";
  return variants.every((variant) => variant.stockStatus === "onbackorder")
    ? "https://schema.org/BackOrder"
    : "https://schema.org/InStock";
}
