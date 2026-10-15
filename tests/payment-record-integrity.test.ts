import { describe, expect, test } from "bun:test";
import { assertPersistedPaymentMatchesOrder } from "../src/lib/payment-record-integrity";

const p = {
  order_id: "cd2e00bd-8ecf-4e34-9ddb-99024804cdbd",
  amount_cents: 16599,
  currency: "CAD",
};

describe("Persisted Stripe payment belongs to the original order", () => {
  test("accepts the same order/amount/currency regardless of currency casing", () => {
    expect(() => assertPersistedPaymentMatchesOrder(
      { ...p, currency: "cad" }, p.order_id, 16599, "CAD",
    )).not.toThrow();
  });
  test("rejects missing and zero records", () => {
    expect(() => assertPersistedPaymentMatchesOrder(null, p.order_id, 16599, "CAD")).toThrow();
    expect(() => assertPersistedPaymentMatchesOrder(undefined, p.order_id, 16599, "CAD")).toThrow();
    expect(() => assertPersistedPaymentMatchesOrder({ ...p, amount_cents: 0 }, p.order_id, 16599, "CAD")).toThrow();
  });
  test("rejects orders belonging to other customers or arbitrary Stripe records", () => {
    expect(() => assertPersistedPaymentMatchesOrder(p, "different-order", 16599, "CAD")).toThrow();
    expect(() => assertPersistedPaymentMatchesOrder({ ...p, order_id: "" }, p.order_id, 16599, "CAD")).toThrow();
  });
  test("rejects modified prices or currencies", () => {
    expect(() => assertPersistedPaymentMatchesOrder(p, p.order_id, 16600, "CAD")).toThrow();
    expect(() => assertPersistedPaymentMatchesOrder(p, p.order_id, 16599, "USD")).toThrow();
  });
});
