import { describe, expect, test } from "bun:test";
import { findVerifiedProducts } from "../src/lib/verified-catalog";

const bakery = { id: "b1", name: "Atelier vérifié", area: "Montréal", active: true };
const cake = { id: "p1", slug: "shortcake-fraise", name: "Shortcake fraise", bakery_id: "b1", base_price_cents: 3600, active: true };

describe("LIVE catalog retrieval", () => {
  test("only provides products actually returned by the database", () => {
    expect(findVerifiedProducts("shortcake", [cake], [bakery])).toEqual([
      { slug: "shortcake-fraise", name: "Shortcake fraise", price: 36 },
    ]);
    expect(findVerifiedProducts("vanille", [cake], [bakery])).toEqual([]);
  });
  test("never offers a product from a disabled bakery", () => {
    expect(findVerifiedProducts("shortcake", [cake], [{ ...bakery, active: false }])).toEqual([]);
  });
  test("excludes disabled products and zero or non-integral prices", () => {
    expect(findVerifiedProducts("shortcake", [
      { ...cake, active: false },
      { ...cake, base_price_cents: 0 },
      { ...cake, base_price_cents: 123.45 },
    ], [bakery])).toEqual([]);
  });
  test("does not fall back to hardcoded products for an empty live catalog", () => {
    expect(findVerifiedProducts("shortcake", [], [bakery])).toEqual([]);
    expect(findVerifiedProducts("shortcake", [cake], [])).toEqual([]);
    expect(findVerifiedProducts("de", [cake], [bakery])).toEqual([]);
  });
});
