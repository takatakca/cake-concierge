import { describe, expect, test } from "bun:test";
import {
  assertPaymentMatchesOrder,
  verifyStripeSignature,
  type RecordedPayment,
} from "../src/lib/stripe-webhook-security";

const order: RecordedPayment = {
  id: "0c7db741-aa66-4ea7-b6b3-a8f6d41c7010",
  total_cents: 16499,
  currency: "CAD",
  stripe_payment_intent_id: "pi_inntime_123",
};

const paid = {
  id: "pi_inntime_123",
  amount: 16499,
  amount_received: 16499,
  currency: "cad",
  metadata: { order_id: order.id },
};

async function header(payload: string, timestamp: number, key: string) {
  const encoder = new TextEncoder();
  const cryptoKey = await crypto.subtle.importKey(
    "raw", encoder.encode(key), { name: "HMAC", hash: "SHA-256" }, false, ["sign"],
  );
  const digest = new Uint8Array(
    await crypto.subtle.sign("HMAC", cryptoKey, encoder.encode(timestamp + "." + payload)),
  );
  const hmac = Array.from(digest, (byte) => byte.toString(16).padStart(2, "0")).join("");
  return "t=" + timestamp + ",v1=" + hmac;
}

describe("Stripe webhook signature verification", () => {
  test("accepts correctly signed payload", async () => {
    const now = 1_784_000_000_000;
    const payload = JSON.stringify({ id: "evt_valid", type: "payment_intent.succeeded" });
    expect(await verifyStripeSignature(payload, await header(payload, now / 1000, "whsec_test"), "whsec_test", now)).toBe(true);
  });

  test("rejects altered bodies, wrong secrets, and stale timestamps", async () => {
    const now = 1_784_000_000_000;
    const payload = '{"id":"evt_valid"}';
    const signature = await header(payload, now / 1000, "whsec_test");
    expect(await verifyStripeSignature(payload + " ", signature, "whsec_test", now)).toBe(false);
    expect(await verifyStripeSignature(payload, signature, "whsec_other", now)).toBe(false);
    expect(await verifyStripeSignature(payload, signature, "whsec_test", now + 301_000)).toBe(false);
  });

  test("accepts any matching v1 during key rotation", async () => {
    const now = 1_784_000_000_000;
    const payload = '{"id":"evt_rotated"}';
    const signed = await header(payload, now / 1000, "secret-two");
    expect(await verifyStripeSignature(payload, "v1=" + "0".repeat(64) + "," + signed, "secret-two", now)).toBe(true);
  });

  test("rejects empty or malformed signatures", async () => {
    expect(await verifyStripeSignature("{}", "t=bad,v1=hello", "whsec_test")).toBe(false);
    expect(await verifyStripeSignature("{}", "", "whsec_test")).toBe(false);
  });
});

describe("PaymentIntent ownership and amount", () => {
  test("accepts a matching settled payment", () => {
    expect(() => assertPaymentMatchesOrder(order, paid, true)).not.toThrow();
  });

  test("rejects tampered order, intent, currency, and amount", () => {
    expect(() => assertPaymentMatchesOrder(order, { ...paid, metadata: { order_id: "another" } }, true)).toThrow();
    expect(() => assertPaymentMatchesOrder(order, { ...paid, id: "pi_wrong" }, true)).toThrow();
    expect(() => assertPaymentMatchesOrder(order, { ...paid, currency: "usd" }, true)).toThrow();
    expect(() => assertPaymentMatchesOrder(order, { ...paid, amount_received: 1 }, true)).toThrow();
    expect(() => assertPaymentMatchesOrder(order, { ...paid, amount: 1 }, false)).toThrow();
  });
});
