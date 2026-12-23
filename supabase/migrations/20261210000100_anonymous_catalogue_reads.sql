-- Public browsing requires no access to account-role lookups. Staff continue
-- to use the authenticated policies when previewing unpublished inventory.
ALTER POLICY bakeries_public_read ON public.bakeries TO authenticated;
CREATE POLICY bakeries_anonymous_catalogue ON public.bakeries
  FOR SELECT TO anon USING (active);

ALTER POLICY products_public_read ON public.products TO authenticated;
CREATE POLICY products_anonymous_catalogue ON public.products
  FOR SELECT TO anon USING (active AND EXISTS (
    SELECT 1 FROM public.bakeries b WHERE b.id = bakery_id AND b.active
  ));

ALTER POLICY variants_public_read ON public.product_variants
  TO anon, authenticated USING (active AND EXISTS (
    SELECT 1 FROM public.products p JOIN public.bakeries b ON b.id = p.bakery_id
    WHERE p.id = product_id AND p.active AND b.active
  ));
