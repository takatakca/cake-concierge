/**
 * Fail-closed fulfillment policy for LIVE-only releases.
 *
 * No synthetic pricing, ETA or courier state may be presented as a genuine
 * quote/delivery on any production deployment, even with stale env flags.
 */
export function assertSimulationAllowed(
  allowFlag: string | undefined,
  nodeEnv: string | undefined,
): void {
  // Cloud/edge runtimes may leave NODE_ENV unset: treating "not production"
  // as "development" would silently re-enable fake couriers on LIVE workers.
  if ((nodeEnv !== "development" && nodeEnv !== "test") || allowFlag !== "true") {
    throw new Error(
      "Livraison réelle indisponible : estimation ou expédition simulée interdite. " +
      "Contactez le soutien avant de commander.",
    );
  }
}
