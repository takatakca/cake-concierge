/**
 * Stripe webhook validation helpers. Browser-safe pure logic, used only by
 * trusted server handlers. Never take an order amount from the webhook alone.
 */
export type RecordedPayment = {
  id: string;
  total_cents: number;
  currency: string;
  stripe_payment_intent_id: string | null;
};
export type StripePaymentSnapshot = {
  id: string;
  amount_received?: number;
  amount?: number;
  currency?: string;
  metadata?: { order_id?: string };
};

export function assertPaymentMatchesOrder(
  order: RecordedPayment,
  payment: StripePaymentSnapshot,
  requireAmountReceived = false,
): void {
  if (!order.id || payment.metadata?.order_id !== order.id)
    throw new Error("Stripe order metadata mismatch");
  if (!payment.id || payment.id !== order.stripe_payment_intent_id)
    throw new Error("Stripe PaymentIntent does not belong to this order");
  const actualAmount = requireAmountReceived ? payment.amount_received : payment.amount;
  if (typeof actualAmount !== "number" || !Number.isSafeInteger(actualAmount) || actualAmount !== order.total_cents || actualAmount <= 0)
    throw new Error("Stripe payment amount mismatch");
  if (!payment.currency || payment.currency.toUpperCase() !== order.currency.toUpperCase())
    throw new Error("Stripe currency mismatch");
}

export async function verifyStripeSignature(
  payload: string,
  header: string,
  secret: string,
  nowMs = Date.now(),
): Promise<boolean> {
  if (!header || !secret || !Number.isFinite(nowMs)) return false;
  const pairs = header.split(",").map((value) => value.trim().split("="));
  const timestamp = pairs.find((p) => p[0] === "t")?.[1] ?? "";
  const signatures = pairs
    .filter((p) => p.length === 2 && p[0] === "v1" && /^[0-9a-f]{64}$/i.test(p[1]))
    .map((p) => p[1].toLowerCase());
  if (!/^\d{10,}$/.test(timestamp) || signatures.length === 0) return false;
  const timestampSeconds = Number(timestamp);
  if (!Number.isSafeInteger(timestampSeconds) || Math.abs(nowMs / 1000 - timestampSeconds) > 300) return false;

  const encoder = new TextEncoder();
  const key = await crypto.subtle.importKey(
    "raw", encoder.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"],
  );
  const digest = new Uint8Array(await crypto.subtle.sign("HMAC", key, encoder.encode(timestamp + "." + payload)));
  const expectedHex = Array.from(digest, (byte) => byte.toString(16).padStart(2, "0")).join("");
  // Compare every valid v1 signature (Stripe can rotate signing secrets).
  return signatures.some((candidate) => {
    let mismatch = 0;
    for (let i = 0; i < expectedHex.length; i++) {
      mismatch |= expectedHex.charCodeAt(i) ^ candidate.charCodeAt(i);
    }
    return mismatch === 0;
  });
}
