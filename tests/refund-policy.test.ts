import { describe, expect, test } from "bun:test";
import { assertFullRefundEligible, assertRefundProviderResponse } from "../src/lib/refund-policy";

const order = {
  id: "81f55291-2be1-4f32-9129-aaf1cdef2020",
  status: "vendor_pending",
  total_cents: 12599,
  currency: "CAD",
  paid_at: "2026-10-16T12:00:00.000Z",
  stripe_payment_intent_id: "pi_refund_test",
};
const payment = {
  order_id: order.id,
  amount_cents: order.total_cents,
  currency: "cad",
  status: "succeeded",
  stripe_payment_intent_id: order.stripe_payment_intent_id,
};

describe("Full refund authorization safety", () => {
  test("accepts an undelivered, fully paid order and matching captured payment", () => {
    expect(() => assertFullRefundEligible(order, payment, false, false)).not.toThrow();
  });
  test("rejects unpaid orders, mismatched payment and invalid currency", () => {
    expect(() => assertFullRefundEligible({ ...order, paid_at: null }, payment, false, false)).toThrow();
    expect(() => assertFullRefundEligible(order, { ...payment, status: "pending" }, false, false)).toThrow();
    expect(() => assertFullRefundEligible(order, { ...payment, amount_cents: 11000 }, false, false)).toThrow();
    expect(() => assertFullRefundEligible(order, { ...payment, order_id: "different" }, false, false)).toThrow();
    expect(() => assertFullRefundEligible({ ...order, currency: "USD" }, payment, false, false)).toThrow();
  });
  test("rejects dispatched orders, previous refunds and terminal states", () => {
    expect(() => assertFullRefundEligible(order, payment, true, false)).toThrow();
    expect(() => assertFullRefundEligible(order, payment, false, true)).toThrow();
    for (const status of ["ready_for_pickup", "courier_requested", "courier_assigned", "picked_up", "delivered", "refunded", "cancelled"]) {
      expect(() => assertFullRefundEligible({ ...order, status }, payment, false, false)).toThrow();
    }
  });
  test("accepts only the original full Stripe refund response", () => {
    expect(() => assertRefundProviderResponse({
      id: "re_safe", amount: order.total_cents,
      payment_intent: order.stripe_payment_intent_id, status: "succeeded",
    }, "pi_refund_test", order.total_cents)).not.toThrow();
    expect(() => assertRefundProviderResponse({
      id: "re_wrong", amount: 100,
      payment_intent: "pi_refund_test", status: "succeeded",
    }, "pi_refund_test", order.total_cents)).toThrow();
    expect(() => assertRefundProviderResponse({
      id: "re_other", amount: order.total_cents,
      payment_intent: "pi_other", status: "succeeded",
    }, "pi_refund_test", order.total_cents)).toThrow();
    expect(() => assertRefundProviderResponse({
      id: "not_refund", amount: order.total_cents,
      payment_intent: "pi_refund_test", status: "succeeded",
    }, "pi_refund_test", order.total_cents)).toThrow();
  });
});
