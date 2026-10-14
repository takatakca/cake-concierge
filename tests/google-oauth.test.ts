import { describe, expect, test } from "bun:test";
import { safeAccountRedirect } from "../src/lib/google-oauth";

describe("Google OAuth return URL guard", () => {
  test("allows same-app path and query", () => {
    expect(safeAccountRedirect("/account")).toBe("/account");
    expect(safeAccountRedirect("/orders/123?tab=payment")).toBe("/orders/123?tab=payment");
  });

  test("rejects external or protocol-relative targets", () => {
    for (const target of [
      "https://example.com/steal", "http://example.com", "//example.com",
      "/\\example.com", "account", "", "\r\n//evil.example",
    ]) {
      expect(safeAccountRedirect(target)).toBe("/account");
    }
  });

  test("uses a safe fallback for missing redirect", () => {
    expect(safeAccountRedirect(undefined)).toBe("/account");
    expect(safeAccountRedirect(null)).toBe("/account");
  });
});
