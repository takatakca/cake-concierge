GRANT SELECT ON public.bakeries TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON public.bakeries TO authenticated;
GRANT ALL ON public.bakeries TO service_role;

GRANT SELECT ON public.products TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON public.products TO authenticated;
GRANT ALL ON public.products TO service_role;

GRANT SELECT ON public.product_variants TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON public.product_variants TO authenticated;
GRANT ALL ON public.product_variants TO service_role;

GRANT SELECT, INSERT, UPDATE ON public.orders TO authenticated;
GRANT ALL ON public.orders TO service_role;

GRANT SELECT, INSERT ON public.order_items TO authenticated;
GRANT ALL ON public.order_items TO service_role;

CREATE TABLE IF NOT EXISTS public.order_item_modifiers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_item_id uuid NOT NULL REFERENCES public.order_items(id) ON DELETE CASCADE,
  modifier_id text NOT NULL,
  label_snapshot text NOT NULL,
  unit_price_cents integer NOT NULL,
  quantity integer NOT NULL DEFAULT 1 CHECK (quantity > 0),
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT ON public.order_item_modifiers TO authenticated;
GRANT ALL ON public.order_item_modifiers TO service_role;
ALTER TABLE public.order_item_modifiers ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS order_item_modifiers_read ON public.order_item_modifiers;
CREATE POLICY order_item_modifiers_read ON public.order_item_modifiers FOR SELECT TO authenticated USING (
  EXISTS (
    SELECT 1
    FROM public.order_items oi
    JOIN public.orders o ON o.id = oi.order_id
    WHERE oi.id = order_item_modifiers.order_item_id
      AND (
        o.user_id = auth.uid()
        OR public.has_role(auth.uid(),'admin')
        OR EXISTS (SELECT 1 FROM public.bakeries b WHERE b.id = o.bakery_id AND b.owner_id = auth.uid())
      )
  )
);
DROP POLICY IF EXISTS order_item_modifiers_insert ON public.order_item_modifiers;
CREATE POLICY order_item_modifiers_insert ON public.order_item_modifiers FOR INSERT TO authenticated WITH CHECK (
  EXISTS (
    SELECT 1
    FROM public.order_items oi
    JOIN public.orders o ON o.id = oi.order_id
    WHERE oi.id = order_item_modifiers.order_item_id
      AND o.user_id = auth.uid()
  )
);
CREATE INDEX IF NOT EXISTS idx_order_item_modifiers_item ON public.order_item_modifiers(order_item_id);