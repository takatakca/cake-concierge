/**
 * Fail-closed assertion for a Stripe intent's persisted payment row.
 *
 * A successful upsert with ignoreDuplicates only confirms no SQL error; the
 * pre-existing row still needs to belong to the same order, amount and currency.
 */
export type PersistedPayment = {
  order_id: string;
  amount_cents: number;
  currency: string;
} | null | undefined;

export function assertPersistedPaymentMatchesOrder(
  payment: PersistedPayment,
  orderId: string,
  totalCents: number,
  currency: string,
): void {
  if (!payment || !orderId || !Number.isSafeInteger(totalCents) || totalCents <= 0 ||
      payment.order_id !== orderId ||
      !Number.isSafeInteger(payment.amount_cents) ||
      payment.amount_cents !== totalCents ||
      !payment.currency || !currency ||
      payment.currency.toUpperCase() !== currency.toUpperCase()) {
    throw new Error("Le dossier de paiement ne correspond pas à cette commande.");
  }
}
