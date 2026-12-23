import { readFileSync } from "node:fs";
import { describe, expect, test } from "bun:test";

const contact = readFileSync(new URL("../src/routes/contact.tsx", import.meta.url), "utf8");
const partners = readFileSync(new URL("../src/routes/for-bakeries.tsx", import.meta.url), "utf8");

describe("public submission boundaries", () => {
  test("contact form cannot claim a message was sent without a receiver", () => {
    expect(contact).not.toContain("alert(");
    expect(contact).toContain("Aucun message n’est envoyé depuis cette page.");
    expect(contact).toContain("onSubmit={(e) => e.preventDefault()}");
    const fields = [...contact.matchAll(/<(?:input|textarea)\b[^>]*>/g)].map(([tag]) => tag);
    expect(fields.length).toBeGreaterThan(0);
    expect(fields.every((tag) => /\bdisabled\b/.test(tag))).toBe(true);
    expect(contact).toContain('type="button" disabled');
  });

  test("bakery partnership form cannot claim a request was sent without a receiver", () => {
    expect(partners).not.toContain("alert(");
    expect(partners).toContain("Aucune demande de partenariat n’est envoyée.");
    expect(partners).toContain("onSubmit={(e) => e.preventDefault()}");
    const fields = [...partners.matchAll(/<(?:input|textarea)\b[^>]*>/g)].map(([tag]) => tag);
    expect(fields.length).toBeGreaterThan(0);
    expect(fields.every((tag) => /\bdisabled\b/.test(tag))).toBe(true);
    expect(partners).toContain('type="button" disabled');
  });
});
