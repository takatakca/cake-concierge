export type StoredAddress = {
  label: string;
  postal?: string;
  city?: string;
  savedAt: string;
};

const KEY = "sucre-delivery-address";

export function readDeliveryAddress(): StoredAddress | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as StoredAddress) : null;
  } catch {
    return null;
  }
}

export function saveDeliveryAddress(a: Omit<StoredAddress, "savedAt">) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(KEY, JSON.stringify({ ...a, savedAt: new Date().toISOString() }));
    window.dispatchEvent(new Event("sucre:address"));
  } catch {
    /* storage unavailable — non fatal */
  }
}

/** Grand Montréal postal prefixes we currently serve (H = Montréal island, J = Rive-Nord/Sud). */
const SERVED_PREFIXES = ["H1", "H2", "H3", "H4", "H7", "H8", "H9", "J4", "J7"];

export function normalizePostal(input: string) {
  return input.toUpperCase().replace(/[^A-Z0-9]/g, "");
}

export type ZoneResult =
  | { state: "incomplete" }
  | { state: "available"; prefix: string }
  | { state: "unavailable"; prefix: string };

/** Purely local, indicative zone check — never presented as a live courier quote. */
export function checkZone(input: string): ZoneResult {
  const match = normalizePostal(input).match(/[A-Z]\d[A-Z]/);
  if (!match) return { state: "incomplete" };
  const prefix = match[0].slice(0, 2);
  return SERVED_PREFIXES.includes(prefix)
    ? { state: "available", prefix }
    : { state: "unavailable", prefix };
}
