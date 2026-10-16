/**
 * Live courier truth comes only from the authenticated courier webhook or
 * dedicated admin reconciliation, never from a merchant clicking a button.
 * Manual controls are intentionally limited to explicit local test deliveries.
 */
export type VendorDelivery = {
  provider: string | null;
  is_test: boolean | null;
  status: string | null;
} | null | undefined;

export function canVendorManuallyUpdateDelivery(delivery: VendorDelivery): boolean {
  return delivery?.provider === "test" &&
    delivery.is_test === true &&
    !!delivery.status &&
    !["delivered", "cancelled", "returned"].includes(delivery.status);
}
