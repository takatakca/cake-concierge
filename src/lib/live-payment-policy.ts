/**
 * Shared, testable gate for real Stripe charges.
 * This is in addition to (not a replacement for) ownership, quote validity,
 * price integrity and Stripe signature checks at the API boundaries.
 */
export type DeliveryQuoteGate = {
  id: string | null;
  is_test: boolean;
  order_id?: string | null;
} | null;

export function isLiveStripeKey(key: string | undefined): boolean {
  return !!key && (key.startsWith("sk_live_") || key.startsWith("rk_live_"));
}

export function assertLivePaymentAllowed(
  stripeKey: string | undefined,
  enableLivePayments: string | undefined,
  quote: DeliveryQuoteGate,
  orderId?: string,
): void {
  if (!isLiveStripeKey(stripeKey)) return;
  if (enableLivePayments !== "true") {
    throw new Error("Paiements réels non activés pour cette boutique.");
  }
  if (!quote?.id || quote.is_test) {
    throw new Error("Livraison réelle indisponible : aucun paiement ne peut être encaissé.");
  }
  // An existing order must only reuse a quote it has already claimed.
  if (orderId && quote.order_id !== orderId) {
    throw new Error("Estimation de livraison non associée à cette commande.");
  }
}
