import { optionalStorageAllowed, preferenceEvent } from "./storefront-preferences";
import { useEffect, useState } from "react";

/** Recently viewed products (slugs, most recent first), stored locally. */
const KEY = "sucre:recent";
const EVT = "sucre:recent-changed";
const MAX = 12;

function read(): string[] {
  if (!optionalStorageAllowed()) return [];
  try {
    const raw = window.localStorage.getItem(KEY);
    const parsed = raw ? (JSON.parse(raw) as unknown) : [];
    return Array.isArray(parsed) ? parsed.filter((s): s is string => typeof s === "string") : [];
  } catch {
    return [];
  }
}

export function recordView(slug: string) {
  if (!optionalStorageAllowed()) return;
  const next = [slug, ...read().filter((s) => s !== slug)].slice(0, MAX);
  try {
    window.localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    /* ignore */
  }
  window.dispatchEvent(new CustomEvent(EVT));
}

export function useRecentlyViewed() {
  const [slugs, setSlugs] = useState<string[]>([]);
  useEffect(() => {
    const sync = () => setSlugs(read());
    sync();
    window.addEventListener(EVT, sync);
    window.addEventListener(preferenceEvent, sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener(EVT, sync);
      window.removeEventListener(preferenceEvent, sync);
      window.removeEventListener("storage", sync);
    };
  }, []);
  return slugs;
}
