import { describe, expect, test } from "bun:test";
import {
  isPublicStockVariantAvailable,
  schemaOfferAvailability,
  type PublicStockVariant,
} from "../src/lib/catalogue-availability";

const variant = (overrides: Partial<PublicStockVariant> = {}): PublicStockVariant => ({
  active: true,
  stock_status: "instock",
  stock_quantity: 4,
  manage_stock: false,
  ...overrides,
});

describe("public catalogue stock availability", () => {
  test("shows an active unmanaged in-stock variant", () => {
    expect(isPublicStockVariantAvailable(variant())).toBe(true);
  });

  test("shows an actively managed variant only with a positive integer quantity", () => {
    expect(isPublicStockVariantAvailable(variant({ manage_stock: true, stock_quantity: 4 }))).toBe(true);
    expect(isPublicStockVariantAvailable(variant({ manage_stock: true, stock_quantity: 0 }))).toBe(false);
    expect(isPublicStockVariantAvailable(variant({ manage_stock: true, stock_quantity: null }))).toBe(false);
    expect(isPublicStockVariantAvailable(variant({ manage_stock: true, stock_quantity: -1 }))).toBe(false);
    expect(isPublicStockVariantAvailable(variant({ manage_stock: true, stock_quantity: 1.5 }))).toBe(false);
  });

  test("fails closed for inactive, out-of-stock, missing and unknown states", () => {
    expect(isPublicStockVariantAvailable(variant({ active: false }))).toBe(false);
    expect(isPublicStockVariantAvailable(variant({ stock_status: "outofstock" }))).toBe(false);
    expect(isPublicStockVariantAvailable(variant({ stock_status: null }))).toBe(false);
    expect(isPublicStockVariantAvailable(variant({ stock_status: "unknown" }))).toBe(false);
  });

  test("retains an explicitly on-backorder variant", () => {
    expect(isPublicStockVariantAvailable(variant({
      stock_status: "onbackorder",
      manage_stock: true,
      stock_quantity: 0,
    }))).toBe(true);
  });
});

describe("product offer structured-data availability", () => {
  test("uses BackOrder when every available variant is on backorder", () => {
    expect(schemaOfferAvailability([{ stockStatus: "onbackorder" }, { stockStatus: "onbackorder" }]))
      .toBe("https://schema.org/BackOrder");
  });

  test("uses InStock when at least one variant is in stock", () => {
    expect(schemaOfferAvailability([{ stockStatus: "onbackorder" }, { stockStatus: "instock" }]))
      .toBe("https://schema.org/InStock");
  });

  test("uses OutOfStock when no variants are available", () => {
    expect(schemaOfferAvailability([])).toBe("https://schema.org/OutOfStock");
  });
});
