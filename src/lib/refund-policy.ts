/**
 * Fail-closed eligibility gate for full Stripe refunds.
 *
 * An order can only be refunded before the bakery has prepared a courier
 * hand-off. Any prior refund (including pending or failed) needs manual
 * reconciliation; never create a second refund with a new Stripe key.
 */
export type RefundableOrder = {
  id: string;
  status: string;
  total_cents: number;
  currency: string;
  paid_at: string | null;
  stripe_payment_intent_id: string | null;
};
export type RefundablePayment = {
  order_id: string;
  amount_cents: number;
  currency: string;
  status: string;
  stripe_payment_intent_id: string | null;
} | null;

export const FULL_REFUND_STATES = ["paid", "vendor_pending", "preparing"] as const;

export function assertFullRefundEligible(
  order: RefundableOrder,
  payment: RefundablePayment,
  hasDelivery: boolean,
  hasAnyPriorRefund: boolean,
): void {
  if (!FULL_REFUND_STATES.some((s) => s === order.status) ||
      !order.paid_at || !order.stripe_payment_intent_id ||
      !Number.isSafeInteger(order.total_cents) || order.total_cents <= 0 ||
      order.currency.toUpperCase() !== "CAD") {
    throw new Error("Cette commande n'est pas admissible à un remboursement automatique.");
  }
  if (!payment || payment.order_id !== order.id ||
      payment.stripe_payment_intent_id !== order.stripe_payment_intent_id ||
      payment.status !== "succeeded" ||
      payment.amount_cents !== order.total_cents ||
      payment.currency.toUpperCase() !== order.currency.toUpperCase()) {
    throw new Error("Le paiement Stripe confirmé ne correspond pas à cette commande.");
  }
  if (hasDelivery) {
    throw new Error("Une livraison existe déjà : vérification manuelle nécessaire avant remboursement.");
  }
  if (hasAnyPriorRefund) {
    throw new Error("Un remboursement existe déjà : vérifiez son état Stripe avant toute nouvelle demande.");
  }
}

export function assertRefundProviderResponse(
  refund: { id?: string; amount?: number; payment_intent?: string | null; status?: string },
  paymentIntentId: string,
  expectedAmountCents: number,
): void {
  if (!refund.id?.startsWith("re_") ||
      !Number.isSafeInteger(refund.amount) ||
      refund.amount !== expectedAmountCents ||
      (refund.payment_intent && refund.payment_intent !== paymentIntentId) ||
      !["pending", "succeeded", "failed", "canceled", "requires_action"].includes(refund.status ?? "")) {
    throw new Error("Réponse de remboursement Stripe invalide : rapprochement manuel nécessaire.");
  }
}
