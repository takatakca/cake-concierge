import { useCallback, useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/use-auth";
import { getPublicCatalog, getPublicProductBySlug } from "@/lib/catalogue.functions";

const KEY = "sucre:favorites";
const EVT = "sucre:favorites-changed";

function readLocal(): string[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(KEY);
    const parsed = raw ? JSON.parse(raw) as unknown : [];
    return Array.isArray(parsed) ? parsed.filter((value): value is string => typeof value === "string") : [];
  } catch {
    return [];
  }
}
function writeLocal(slugs: string[]) {
  try { window.localStorage.setItem(KEY, JSON.stringify(slugs)); } catch { /* storage unavailable */ }
  window.dispatchEvent(new CustomEvent(EVT));
}

export function useFavorites() {
  const { user, loading: authLoading } = useAuth();
  const [slugs, setSlugs] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    const sync = async () => {
      if (authLoading) return;
      if (!user) {
        setSlugs(readLocal());
        setLoading(false);
        return;
      }
      setLoading(true);
      try {
        const [favoriteRows, catalog] = await Promise.all([
          supabase.from("customer_favorites").select("product_id"),
          getPublicCatalog(),
        ]);
        if (favoriteRows.error) throw favoriteRows.error;
        const ids = new Set((favoriteRows.data ?? []).map((row) => row.product_id));
        const local = readLocal();
        const localProducts = catalog.products.filter((product) => local.includes(product.slug));
        if (localProducts.length) {
          const { error } = await supabase.from("customer_favorites").upsert(
            localProducts.map((product) => ({ user_id: user.id, product_id: product.id })),
            { onConflict: "user_id,product_id", ignoreDuplicates: true },
          );
          if (error) throw error;
          for (const product of localProducts) ids.add(product.id);
        }
        if (active) setSlugs(catalog.products.filter((product) => ids.has(product.id)).map((product) => product.slug));
      } catch {
        if (active) setSlugs(readLocal());
      } finally {
        if (active) setLoading(false);
      }
    };
    void sync();
    const onStorage = () => { if (!user) setSlugs(readLocal()); };
    window.addEventListener(EVT, onStorage);
    window.addEventListener("storage", onStorage);
    return () => {
      active = false;
      window.removeEventListener(EVT, onStorage);
      window.removeEventListener("storage", onStorage);
    };
  }, [user, authLoading]);

  const toggle = useCallback(async (slug: string): Promise<boolean> => {
    const exists = slugs.includes(slug);
    if (!user) {
      const next = exists ? slugs.filter((item) => item !== slug) : [...slugs, slug];
      writeLocal(next);
      setSlugs(next);
      return !exists;
    }

    const product = await getPublicProductBySlug({ data: { slug } });
    if (!product) throw new Error("Ce produit n'est plus disponible.");
    if (exists) {
      const { error } = await supabase.from("customer_favorites").delete()
        .eq("user_id", user.id).eq("product_id", product.id);
      if (error) throw error;
    } else {
      const { error } = await supabase.from("customer_favorites").insert({
        user_id: user.id, product_id: product.id,
      });
      if (error) throw error;
    }
    const next = exists ? slugs.filter((item) => item !== slug) : [...slugs, slug];
    setSlugs(next);
    return !exists;
  }, [slugs, user]);

  const isFavorite = useCallback((slug: string) => slugs.includes(slug), [slugs]);
  return { slugs, loading, toggle, isFavorite };
}
