-- Signed-in users must not read the catalogue of an inactive bakery. Anonymous visitors
-- and variants already require an active bakery; products_public_read did not.
-- Admins and the bakery owner keep full access.
DROP POLICY IF EXISTS "products_public_read" ON public.products;
CREATE POLICY "products_public_read" ON public.products FOR SELECT TO authenticated USING (
  (active AND EXISTS (SELECT 1 FROM public.bakeries b WHERE b.id = products.bakery_id AND b.active))
  OR public.has_role(auth.uid(), 'admin')
  OR EXISTS (SELECT 1 FROM public.bakeries b WHERE b.id = products.bakery_id AND b.owner_id = auth.uid())
);
