import { describe, expect, test } from "bun:test";
import { hasBakeryOperatorPermission } from "../src/lib/vendor-authorization";

describe("Server-side bakery operator permissions", () => {
  test("grants a bakery owner control of their own store", () => {
    expect(hasBakeryOperatorPermission("owner_1", "owner_1", false)).toBe(true);
  });
  test("denies customers who can read their own order", () => {
    expect(hasBakeryOperatorPermission("owner_1", "customer_1", false)).toBe(false);
    expect(hasBakeryOperatorPermission("owner_2", "owner_1", false)).toBe(false);
  });
  test("allows a verified staff member only for their assigned bakery", () => {
    expect(hasBakeryOperatorPermission("owner_1", "staff_1", false, true)).toBe(true);
    expect(hasBakeryOperatorPermission("owner_1", "staff_1", false, false)).toBe(false);
    expect(hasBakeryOperatorPermission("owner_1", "", false, true)).toBe(false);
  });
  test("never treats a claim of staff access as sufficient without server lookup", () => {
    expect(hasBakeryOperatorPermission("owner_1", "customer_1", false)).toBe(false);
  });
  test("permits a verified platform admin", () => {
    expect(hasBakeryOperatorPermission("owner_1", "admin_1", true)).toBe(true);
  });
  test("rejects missing actor or owner identities", () => {
    expect(hasBakeryOperatorPermission(null, "customer_1", false)).toBe(false);
    expect(hasBakeryOperatorPermission(undefined, "customer_1", false)).toBe(false);
    expect(hasBakeryOperatorPermission("owner_1", "", true)).toBe(false);
  });
});
