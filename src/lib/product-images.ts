import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

export const PRODUCT_IMAGES_BUCKET = "product-images";
export const SIGNED_URL_TTL_SECONDS = 60 * 60 * 24 * 365 * 10; // 10 years

export type ProductImage = {
  id: string;
  product_slug: string;
  storage_path: string;
  public_url: string;
  alt_text: string | null;
  is_primary: boolean;
  sort_order: number;
  created_at: string;
};

export type ProductImagesMap = Record<string, ProductImage[]>;

async function fetchAllProductImages(): Promise<ProductImagesMap> {
  const { data, error } = await supabase
    .from("product_images")
    .select("id,product_slug,storage_path,public_url,alt_text,is_primary,sort_order,created_at")
    .order("sort_order", { ascending: true });
  if (error) throw error;
  const map: ProductImagesMap = {};
  for (const row of (data ?? []) as ProductImage[]) {
    (map[row.product_slug] ||= []).push(row);
  }
  // Ensure primary is first
  for (const slug of Object.keys(map)) {
    map[slug].sort((a, b) => {
      if (a.is_primary !== b.is_primary) return a.is_primary ? -1 : 1;
      return a.sort_order - b.sort_order;
    });
  }
  return map;
}

export function useProductImages() {
  return useQuery({
    queryKey: ["product_images", "all"],
    queryFn: fetchAllProductImages,
    staleTime: 60_000,
  });
}

export function primaryImageFor(map: ProductImagesMap | undefined, slug: string): string | null {
  const list = map?.[slug];
  if (!list || list.length === 0) return null;
  const primary = list.find((i) => i.is_primary) ?? list[0];
  return primary.public_url;
}

export function galleryFor(map: ProductImagesMap | undefined, slug: string): ProductImage[] {
  return map?.[slug] ?? [];
}
