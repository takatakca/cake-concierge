-- Structural regression checks for the WooCommerce catalogue foundation.
-- Runs only against the disposable Supabase database created by CI.
DO $$
DECLARE
  required_column TEXT;
BEGIN
  FOREACH required_column IN ARRAY ARRAY[
    'woo_product_id','sku','stock_status','stock_quantity','manage_stock','permalink','source_updated_at'
  ] LOOP
    IF NOT EXISTS (
      SELECT 1 FROM information_schema.columns
      WHERE table_schema='public' AND table_name='products' AND column_name=required_column
    ) THEN
      RAISE EXCEPTION 'Missing products column: %', required_column;
    END IF;
  END LOOP;

  FOREACH required_column IN ARRAY ARRAY[
    'woo_variation_id','sku','stock_status','stock_quantity','manage_stock','active','attributes'
  ] LOOP
    IF NOT EXISTS (
      SELECT 1 FROM information_schema.columns
      WHERE table_schema='public' AND table_name='product_variants' AND column_name=required_column
    ) THEN
      RAISE EXCEPTION 'Missing product_variants column: %', required_column;
    END IF;
  END LOOP;

  IF to_regclass('public.product_option_groups') IS NULL
     OR to_regclass('public.product_options') IS NULL
     OR to_regclass('public.customer_favorites') IS NULL THEN
    RAISE EXCEPTION 'WooCommerce option or favorites tables are missing';
  END IF;

  IF NOT (SELECT relrowsecurity FROM pg_class WHERE oid='public.customer_favorites'::regclass)
     OR NOT (SELECT relrowsecurity FROM pg_class WHERE oid='public.product_option_groups'::regclass)
     OR NOT (SELECT relrowsecurity FROM pg_class WHERE oid='public.product_options'::regclass) THEN
    RAISE EXCEPTION 'RLS must be enabled on favorites and option tables';
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname='public' AND tablename='customer_favorites' AND policyname='customer_favorites_read_own')
     OR NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname='public' AND tablename='customer_favorites' AND policyname='customer_favorites_insert_own')
     OR NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname='public' AND tablename='customer_favorites' AND policyname='customer_favorites_delete_own') THEN
    RAISE EXCEPTION 'Customer favorites ownership policies are incomplete';
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname='public' AND tablename='product_option_groups' AND policyname='product_option_groups_public_read')
     OR NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname='public' AND tablename='product_option_groups' AND policyname='product_option_groups_vendor_manage')
     OR NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname='public' AND tablename='product_options' AND policyname='product_options_public_read')
     OR NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname='public' AND tablename='product_options' AND policyname='product_options_vendor_manage') THEN
    RAISE EXCEPTION 'Product option access policies are incomplete';
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_indexes WHERE schemaname='public' AND indexname='products_woo_product_id_unique')
     OR NOT EXISTS (SELECT 1 FROM pg_indexes WHERE schemaname='public' AND indexname='product_variants_woo_variation_id_unique') THEN
    RAISE EXCEPTION 'WooCommerce source identifiers must be uniquely indexed';
  END IF;
END $$;

SELECT 'woocommerce_catalog_foundation: PASS' AS result;
