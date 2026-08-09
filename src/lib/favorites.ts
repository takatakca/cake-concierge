import { useCallback, useEffect, useState } from "react";

/**
 * Favorites are stored locally so guests can use them immediately.
 * They are merged into the account view once signed in (read-only merge:
 * local list is the source of truth on this device).
 */
const KEY = "sucre:favorites";
const EVT = "sucre:favorites-changed";

function read(): string[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(KEY);
    const parsed = raw ? (JSON.parse(raw) as unknown) : [];
    return Array.isArray(parsed) ? parsed.filter((s): s is string => typeof s === "string") : [];
  } catch {
    return [];
  }
}

function write(list: string[]) {
  try {
    window.localStorage.setItem(KEY, JSON.stringify(list));
  } catch {
    /* storage unavailable — favorites stay in memory for this page */
  }
  window.dispatchEvent(new CustomEvent(EVT));
}

export function useFavorites() {
  const [slugs, setSlugs] = useState<string[]>([]);

  useEffect(() => {
    const sync = () => setSlugs(read());
    sync();
    window.addEventListener(EVT, sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener(EVT, sync);
      window.removeEventListener("storage", sync);
    };
  }, []);

  const toggle = useCallback((slug: string) => {
    const current = read();
    const next = current.includes(slug) ? current.filter((s) => s !== slug) : [...current, slug];
    write(next);
    return next.includes(slug);
  }, []);

  const isFavorite = useCallback((slug: string) => slugs.includes(slug), [slugs]);

  return { slugs, toggle, isFavorite };
}
