import { createServerFn } from "@tanstack/react-start";
import { createClient } from "@supabase/supabase-js";
import { z } from "zod";
import { isPublicStockVariantAvailable } from "@/lib/catalogue-availability";
import type { Database, Json } from "@/integrations/supabase/types";

export type CatalogVariant = {
  id: string;
  size: string;
  price: number;
  sku: string | null;
  stockStatus: string | null;
  stockQuantity: number | null;
  manageStock: boolean;
};
export type CatalogOption = { id: string; name: string; price: number; sourceKey: string };
export type CatalogOptionGroup = {
  id: string;
  name: string;
  required: boolean;
  minSelections: number;
  maxSelections: number;
  options: CatalogOption[];
};
export type CatalogBakery = {
  id: string;
  slug: string;
  name: string;
  area: string | null;
  blurb: string | null;
  cover: string | null;
  prepMins: number;
  sameDay: boolean;
  rating: number | null;
};
export type CatalogProduct = {
  id: string;
  slug: string;
  name: string;
  bakeryId: string;
  bakerySlug: string;
  bakery: CatalogBakery;
  categories: string[];
  categoryName: string | null;
  image: string | null;
  hasRealImage: boolean;
  blurb: string;
  description: string | null;
  prepMins: number;
  sameDay: boolean;
  variants: CatalogVariant[];
  optionGroups: CatalogOptionGroup[];
};

type RawOption = { id: string; name: string; source_key: string; price_delta_cents: number };
type RawOptionGroup = {
  id: string; name: string; source_key: string; required: boolean;
  min_selections: number; max_selections: number; product_options?: RawOption[] | null;
};
type RawBakery = {
  id: string; slug: string; name: string; area: string | null; blurb: string | null;
  cover_url: string | null; prep_minutes: number; same_day: boolean; rating: number | null; active: boolean;
};
type RawVariant = {
  id: string; label: string; price_cents: number; active: boolean; sku: string | null;
  stock_status: string | null; stock_quantity: number | null; manage_stock: boolean; attributes: Json;
};
type RawProduct = {
  id: string; slug: string; name: string; bakery_id: string; base_price_cents: number;
  category: string | null; description: string | null; image_url: string | null; active: boolean;
  bakeries: RawBakery | RawBakery[] | null;
  product_variants: RawVariant[] | null;
  product_option_groups: RawOptionGroup[] | null;
};

function publicDatabaseClient() {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) throw new Error("LIVE_CATALOG_UNAVAILABLE");
  return createClient<Database>(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

function categorySlug(value: string) {
  return value.toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

async function loadPublicCatalog() {
  const client = publicDatabaseClient();
  const { data: bakeryRows, error: bakeryError } = await client.from("bakeries")
    .select("id,slug,name,area,blurb,cover_url,prep_minutes,same_day,rating,active")
    .eq("active", true)
    .order("name", { ascending: true });
  if (bakeryError) {
    console.error("Public bakery query failed", bakeryError.code);
    throw new Error("LIVE_CATALOG_UNAVAILABLE");
  }

  const { data, error } = await (client.from("products") as any)
    .select(`
      id,slug,name,bakery_id,base_price_cents,category,description,image_url,active,
      bakeries!inner(id,slug,name,area,blurb,cover_url,prep_minutes,same_day,rating,active),
      product_variants!inner(id,label,price_cents,active,sku,stock_status,stock_quantity,manage_stock,attributes),
      product_option_groups(id,source_key,name,required,min_selections,max_selections,
        product_options(id,source_key,name,price_delta_cents))
    `)
    .eq("active", true)
    .order("name", { ascending: true });

  if (error) {
    console.error("Public product query failed", error.code);
    throw new Error("LIVE_CATALOG_UNAVAILABLE");
  }
  const products: CatalogProduct[] = [];
  const bakeryMap = new Map<string, CatalogBakery>();
  for (const row of (bakeryRows ?? []) as RawBakery[]) {
    bakeryMap.set(row.id, {
      id: row.id, slug: row.slug, name: row.name, area: row.area,
      blurb: row.blurb, cover: row.cover_url, prepMins: row.prep_minutes,
      sameDay: row.same_day, rating: row.rating,
    });
  }

  for (const row of (data ?? []) as RawProduct[]) {
    const bakeryRow = Array.isArray(row.bakeries) ? row.bakeries[0] : row.bakeries;
    if (!bakeryRow?.active) continue;
    const bakery: CatalogBakery = {
      id: bakeryRow.id, slug: bakeryRow.slug, name: bakeryRow.name, area: bakeryRow.area,
      blurb: bakeryRow.blurb, cover: bakeryRow.cover_url, prepMins: bakeryRow.prep_minutes,
      sameDay: bakeryRow.same_day, rating: bakeryRow.rating,
    };
    bakeryMap.set(bakery.id, bakery);

    const variants = (row.product_variants ?? [])
      .filter((variant) => isPublicStockVariantAvailable({
        active: variant.active,
        stock_status: variant.stock_status,
        stock_quantity: variant.stock_quantity,
        manage_stock: variant.manage_stock,
      }))
      .map((variant) => ({
        id: variant.id, size: variant.label, price: variant.price_cents / 100,
        sku: variant.sku, stockStatus: variant.stock_status,
        stockQuantity: variant.stock_quantity, manageStock: variant.manage_stock,
      }));
    if (variants.length === 0) continue;

    const optionGroups = (row.product_option_groups ?? []).map((group) => ({
      id: group.id, name: group.name, required: group.required,
      minSelections: group.min_selections, maxSelections: group.max_selections,
      options: (group.product_options ?? []).map((option) => ({
        id: option.id, name: option.name, sourceKey: option.source_key,
        price: option.price_delta_cents / 100,
      })),
    }));
    const categoryName = row.category?.trim() || null;
    products.push({
      id: row.id, slug: row.slug, name: row.name, bakeryId: bakery.id,
      bakerySlug: bakery.slug, bakery, categories: categoryName ? [categorySlug(categoryName)] : [],
      categoryName, image: row.image_url, hasRealImage: Boolean(row.image_url),
      blurb: row.description?.trim() || "Description non fournie par le commerce.",
      description: row.description, prepMins: bakery.prepMins, sameDay: bakery.sameDay,
      variants, optionGroups,
    });
  }

  const categories = [...new Map(products
    .filter((product) => product.categoryName)
    .map((product) => [categorySlug(product.categoryName!), product.categoryName!]))
    .entries()]
    .map(([slug, name]) => ({ slug, name, blurb: "" }))
    .sort((a, b) => a.name.localeCompare(b.name, "fr-CA"));

  return {
    products,
    bakeries: [...bakeryMap.values()].sort((a, b) => a.name.localeCompare(b.name, "fr-CA")),
    categories,
  };
}

export const getPublicCatalog = createServerFn({ method: "GET" }).handler(async () => loadPublicCatalog());

export const getPublicProductBySlug = createServerFn({ method: "GET" })
  .inputValidator((input: { slug: string }) => z.object({ slug: z.string().min(1).max(180) }).parse(input))
  .handler(async ({ data }) => {
    const catalog = await loadPublicCatalog();
    return catalog.products.find((product) => product.slug === data.slug) ?? null;
  });

export const getPublicBakeryBySlug = createServerFn({ method: "GET" })
  .inputValidator((input: { slug: string }) => z.object({ slug: z.string().min(1).max(180) }).parse(input))
  .handler(async ({ data }) => {
    const catalog = await loadPublicCatalog();
    const bakery = catalog.bakeries.find((item) => item.slug === data.slug) ?? null;
    return bakery ? { bakery, products: catalog.products.filter((product) => product.bakeryId === bakery.id) } : null;
  });
