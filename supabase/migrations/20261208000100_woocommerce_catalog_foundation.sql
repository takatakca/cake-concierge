-- WooCommerce catalogue import foundation. Additive only; no demo rows or production data.
-- Existing public.bakeries, products and product_variants remain the canonical entities.
ALTER TABLE public.products
  ADD COLUMN IF NOT EXISTS woo_product_id BIGINT,
  ADD COLUMN IF NOT EXISTS sku TEXT,
  ADD COLUMN IF NOT EXISTS stock_status TEXT,
  ADD COLUMN IF NOT EXISTS stock_quantity INTEGER,
  ADD COLUMN IF NOT EXISTS manage_stock BOOLEAN NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS permalink TEXT,
  ADD COLUMN IF NOT EXISTS source_updated_at TIMESTAMPTZ;
CREATE UNIQUE INDEX IF NOT EXISTS products_woo_product_id_unique
  ON public.products(woo_product_id) WHERE woo_product_id IS NOT NULL;

ALTER TABLE public.product_variants
  ADD COLUMN IF NOT EXISTS woo_variation_id BIGINT,
  ADD COLUMN IF NOT EXISTS sku TEXT,
  ADD COLUMN IF NOT EXISTS stock_status TEXT,
  ADD COLUMN IF NOT EXISTS stock_quantity INTEGER,
  ADD COLUMN IF NOT EXISTS manage_stock BOOLEAN NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS active BOOLEAN NOT NULL DEFAULT true,
  ADD COLUMN IF NOT EXISTS attributes JSONB NOT NULL DEFAULT '{}'::jsonb;
CREATE UNIQUE INDEX IF NOT EXISTS product_variants_woo_variation_id_unique
  ON public.product_variants(woo_variation_id) WHERE woo_variation_id IS NOT NULL;

CREATE TABLE IF NOT EXISTS public.product_option_groups (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id UUID NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
  source_key TEXT NOT NULL,
  name TEXT NOT NULL,
  required BOOLEAN NOT NULL DEFAULT false,
  min_selections SMALLINT NOT NULL DEFAULT 0 CHECK (min_selections >= 0),
  max_selections SMALLINT NOT NULL DEFAULT 1 CHECK (max_selections >= min_selections),
  sort_order INTEGER NOT NULL DEFAULT 0,
  UNIQUE(product_id, source_key)
);
CREATE TABLE IF NOT EXISTS public.product_options (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  option_group_id UUID NOT NULL REFERENCES public.product_option_groups(id) ON DELETE CASCADE,
  source_key TEXT NOT NULL,
  name TEXT NOT NULL,
  price_delta_cents INTEGER NOT NULL DEFAULT 0,
  sort_order INTEGER NOT NULL DEFAULT 0,
  UNIQUE(option_group_id, source_key)
);

CREATE TABLE IF NOT EXISTS public.customer_favorites (
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  product_id UUID NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY(user_id, product_id)
);
ALTER TABLE public.customer_favorites ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS customer_favorites_read_own ON public.customer_favorites;
CREATE POLICY customer_favorites_read_own ON public.customer_favorites
  FOR SELECT TO authenticated USING (auth.uid() = user_id);
DROP POLICY IF EXISTS customer_favorites_insert_own ON public.customer_favorites;
CREATE POLICY customer_favorites_insert_own ON public.customer_favorites
  FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
DROP POLICY IF EXISTS customer_favorites_delete_own ON public.customer_favorites;
CREATE POLICY customer_favorites_delete_own ON public.customer_favorites
  FOR DELETE TO authenticated USING (auth.uid() = user_id);
GRANT SELECT, INSERT, DELETE ON public.customer_favorites TO authenticated;
GRANT ALL ON public.customer_favorites TO service_role;

ALTER TABLE public.product_option_groups ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.product_options ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS product_option_groups_public_read ON public.product_option_groups;
CREATE POLICY product_option_groups_public_read ON public.product_option_groups
  FOR SELECT USING (EXISTS (SELECT 1 FROM public.products p JOIN public.bakeries b ON b.id=p.bakery_id WHERE p.id = product_id AND p.active AND b.active));
DROP POLICY IF EXISTS product_option_groups_vendor_manage ON public.product_option_groups;
CREATE POLICY product_option_groups_vendor_manage ON public.product_option_groups
  FOR ALL TO authenticated
  USING (EXISTS (SELECT 1 FROM public.products p JOIN public.bakeries b ON b.id=p.bakery_id WHERE p.id=product_id AND (b.owner_id=auth.uid() OR public.has_role(auth.uid(),'admin'))))
  WITH CHECK (EXISTS (SELECT 1 FROM public.products p JOIN public.bakeries b ON b.id=p.bakery_id WHERE p.id=product_id AND (b.owner_id=auth.uid() OR public.has_role(auth.uid(),'admin'))));
DROP POLICY IF EXISTS product_options_public_read ON public.product_options;
CREATE POLICY product_options_public_read ON public.product_options
  FOR SELECT USING (EXISTS (SELECT 1 FROM public.product_option_groups g JOIN public.products p ON p.id=g.product_id JOIN public.bakeries b ON b.id=p.bakery_id WHERE g.id=option_group_id AND p.active AND b.active));
DROP POLICY IF EXISTS product_options_vendor_manage ON public.product_options;
CREATE POLICY product_options_vendor_manage ON public.product_options
  FOR ALL TO authenticated
  USING (EXISTS (SELECT 1 FROM public.product_option_groups g JOIN public.products p ON p.id=g.product_id JOIN public.bakeries b ON b.id=p.bakery_id WHERE g.id=option_group_id AND (b.owner_id=auth.uid() OR public.has_role(auth.uid(),'admin'))))
  WITH CHECK (EXISTS (SELECT 1 FROM public.product_option_groups g JOIN public.products p ON p.id=g.product_id JOIN public.bakeries b ON b.id=p.bakery_id WHERE g.id=option_group_id AND (b.owner_id=auth.uid() OR public.has_role(auth.uid(),'admin'))));
GRANT SELECT ON public.product_option_groups, public.product_options TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON public.product_option_groups, public.product_options TO authenticated;
GRANT ALL ON public.product_option_groups, public.product_options TO service_role;

COMMENT ON TABLE public.product_option_groups IS 'Merchant-defined product add-on groups. Do not infer add-ons from standard WooCommerce variation attributes.';
COMMENT ON TABLE public.product_options IS 'Merchant-defined add-on choices; no catalogue values are seeded by this migration.';
