import { describe, expect, test } from "bun:test";
import { assertLivePaymentAllowed, isLiveStripeKey } from "../src/lib/live-payment-policy";

const realQuote = { id: "quote_123", is_test: false, order_id: "order_123" };
const fakeQuote = { id: "quote_test", is_test: true, order_id: "order_123" };

describe("INNTIME live-payment release gate", () => {
  test("identifies both secret and restricted live Stripe keys", () => {
    expect(isLiveStripeKey("sk_live_example")).toBe(true);
    expect(isLiveStripeKey("rk_live_example")).toBe(true);
    expect(isLiveStripeKey("sk_test_example")).toBe(false);
    expect(isLiveStripeKey(undefined)).toBe(false);
  });

  test("never enables live payments from a key alone", () => {
    expect(() => assertLivePaymentAllowed("sk_live_example", undefined, realQuote, "order_123")).toThrow();
    expect(() => assertLivePaymentAllowed("rk_live_example", "false", realQuote, "order_123")).toThrow();
    expect(() => assertLivePaymentAllowed("sk_live_example", "True", realQuote, "order_123")).toThrow();
  });

  test("rejects test or missing delivery quotes with live Stripe keys", () => {
    expect(() => assertLivePaymentAllowed("sk_live_example", "true", fakeQuote, "order_123")).toThrow();
    expect(() => assertLivePaymentAllowed("sk_live_example", "true", null)).toThrow();
    expect(() => assertLivePaymentAllowed("sk_live_example", "true",
      { ...realQuote, id: null }, "order_123")).toThrow();
  });

  test("blocks reuse of another order's quote", () => {
    expect(() => assertLivePaymentAllowed("sk_live_example", "true", realQuote, "order_elsewhere")).toThrow();
    expect(() => assertLivePaymentAllowed("sk_live_example", "true", { ...realQuote, order_id: null }, "order_123")).toThrow();
  });

  test("permits only an explicitly enabled and valid live delivery", () => {
    expect(() => assertLivePaymentAllowed("sk_live_example", "true", realQuote, "order_123")).not.toThrow();
  });

  test("does not block test-mode Stripe from using a marked test quote", () => {
    expect(() => assertLivePaymentAllowed("sk_test_example", undefined, fakeQuote, "order_123")).not.toThrow();
    expect(() => assertLivePaymentAllowed(undefined, undefined, null)).not.toThrow();
  });
});
