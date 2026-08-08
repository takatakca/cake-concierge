/**
 * Centralized feature flags (Phase H).
 * Client-safe: only reads public VITE_* env with safe defaults.
 * Features degrade gracefully when their integration is not configured.
 */
export type FeatureFlag =
  | "AI_SEARCH_ENABLED"
  | "VOICE_SEARCH_ENABLED"
  | "UBER_DIRECT_ENABLED"
  | "PHONE_OTP_ENABLED"
  | "SMART_RECOMMENDATIONS_ENABLED"
  | "PWA_ENABLED";

const DEFAULTS: Record<FeatureFlag, boolean> = {
  AI_SEARCH_ENABLED: true,
  VOICE_SEARCH_ENABLED: true,
  UBER_DIRECT_ENABLED: false,
  PHONE_OTP_ENABLED: false,
  SMART_RECOMMENDATIONS_ENABLED: true,
  PWA_ENABLED: false,
};

function envFlag(name: FeatureFlag): boolean | undefined {
  const raw = (import.meta.env as Record<string, string | undefined>)[`VITE_${name}`];
  if (raw === undefined) return undefined;
  return raw === "true" || raw === "1";
}

export function isEnabled(flag: FeatureFlag): boolean {
  return envFlag(flag) ?? DEFAULTS[flag];
}

/** Voice search also requires browser speech recognition support. */
export function voiceSearchSupported(): boolean {
  if (typeof window === "undefined") return false;
  const w = window as unknown as { SpeechRecognition?: unknown; webkitSpeechRecognition?: unknown };
  return Boolean(w.SpeechRecognition || w.webkitSpeechRecognition);
}
