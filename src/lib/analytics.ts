import { optionalStorageAllowed } from "./storefront-preferences";
/**
 * Privacy-conscious analytics events.
 * Only non-identifying, non-sensitive fields are ever recorded. Card data,
 * passwords, OTP codes, full delivery addresses and auth tokens are never sent.
 */
export type AnalyticsEvent =
  | "search_started"
  | "voice_search_started"
  | "search_completed"
  | "search_zero_results"
  | "product_viewed"
  | "favorite_added"
  | "modifier_selected"
  | "add_to_cart"
  | "checkout_started"
  | "delivery_quote_requested"
  | "order_completed"
  | "tracking_opened"
  | "reorder_started";

type Payload = Record<string, string | number | boolean | null | undefined>;

const BLOCKED = /card|cvc|cvv|password|otp|token|secret|address|phone|email/i;

const BUFFER_KEY = "sucre:analytics";
const MAX = 100;

function sanitize(payload: Payload): Payload {
  const out: Payload = {};
  for (const [k, v] of Object.entries(payload)) {
    if (BLOCKED.test(k)) continue;
    if (typeof v === "string" && v.length > 120) out[k] = v.slice(0, 120);
    else out[k] = v;
  }
  return out;
}

/** Records an event locally. No third-party provider is configured yet. */
export function track(event: AnalyticsEvent, payload: Payload = {}) {
  if (!optionalStorageAllowed()) return;
  const entry = { event, at: new Date().toISOString(), ...sanitize(payload) };
  try {
    const raw = window.localStorage.getItem(BUFFER_KEY);
    const list = raw ? (JSON.parse(raw) as unknown[]) : [];
    const next = [entry, ...(Array.isArray(list) ? list : [])].slice(0, MAX);
    window.localStorage.setItem(BUFFER_KEY, JSON.stringify(next));
  } catch {
    /* ignore */
  }
  window.dispatchEvent(new CustomEvent("sucre:analytics", { detail: entry }));
}

export function readAnalyticsBuffer(): Array<Record<string, unknown>> {
  if (!optionalStorageAllowed()) return [];
  try {
    const raw = window.localStorage.getItem(BUFFER_KEY);
    const list = raw ? (JSON.parse(raw) as unknown) : [];
    return Array.isArray(list) ? (list as Array<Record<string, unknown>>) : [];
  } catch {
    return [];
  }
}
