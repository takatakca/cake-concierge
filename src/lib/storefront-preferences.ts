export const languages = ["fr", "en", "es"] as const;
export type Language = (typeof languages)[number];
export const preferenceEvent = "inntime:preferences";
const languageKey = "inntime:language";
const consentKey = "inntime:optional-storage:v1";

export function preferredLanguage(saved: string | null, browserLanguages: readonly string[]): Language {
  for (const value of [saved, ...browserLanguages]) {
    const base = value?.toLowerCase().split("-")[0];
    const match = languages.find((language) => language === base);
    if (match) return match;
  }
  return "fr";
}

function read(key: string) {
  try { return window.localStorage.getItem(key); } catch { return null; }
}

export function readLanguage(): Language {
  return preferredLanguage(read(languageKey), typeof navigator === "undefined" ? [] : navigator.languages);
}

export function rememberLanguage(language: Language) {
  try { window.localStorage.setItem(languageKey, language); } catch { /* Storage can be disabled. */ }
}

export function optionalStorageAllowed() {
  return read(consentKey) === "allow";
}

export function setOptionalStorage(allow: boolean) {
  try {
    window.localStorage.setItem(consentKey, allow ? "allow" : "deny");
    if (!allow) {
      window.localStorage.removeItem("sucre:analytics");
      window.localStorage.removeItem("sucre:recent");
    }
  } catch { /* Optional storage stays off when inaccessible. */ }
  window.dispatchEvent(new Event(preferenceEvent));
}
