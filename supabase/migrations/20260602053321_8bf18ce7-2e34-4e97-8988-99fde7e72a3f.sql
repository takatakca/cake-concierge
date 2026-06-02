
-- Performance indexes
CREATE INDEX IF NOT EXISTS idx_orders_status ON public.orders(status);
CREATE INDEX IF NOT EXISTS idx_orders_user ON public.orders(user_id);
CREATE INDEX IF NOT EXISTS idx_orders_bakery_status ON public.orders(bakery_id, status);
CREATE INDEX IF NOT EXISTS idx_orders_created ON public.orders(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_orders_stripe_pi ON public.orders(stripe_payment_intent_id);
CREATE INDEX IF NOT EXISTS idx_order_items_order ON public.order_items(order_id);
CREATE INDEX IF NOT EXISTS idx_disputes_order ON public.disputes(order_id);
CREATE INDEX IF NOT EXISTS idx_payment_attempts_pi ON public.payment_attempts(stripe_payment_intent_id);

-- Configurable tax rates (per region)
CREATE TABLE IF NOT EXISTS public.tax_rates (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  region_code text NOT NULL UNIQUE,
  label text NOT NULL,
  rate numeric(6,5) NOT NULL CHECK (rate >= 0 AND rate < 1),
  applies_to_delivery boolean NOT NULL DEFAULT true,
  active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.tax_rates TO anon, authenticated;
GRANT ALL ON public.tax_rates TO service_role;
ALTER TABLE public.tax_rates ENABLE ROW LEVEL SECURITY;
CREATE POLICY tax_rates_public_read ON public.tax_rates FOR SELECT USING (active);
CREATE POLICY tax_rates_admin_manage ON public.tax_rates FOR ALL TO authenticated
  USING (has_any_role(auth.uid(), ARRAY['admin'::app_role,'super_admin'::app_role]))
  WITH CHECK (has_any_role(auth.uid(), ARRAY['admin'::app_role,'super_admin'::app_role]));

INSERT INTO public.tax_rates(region_code,label,rate,applies_to_delivery) VALUES
  ('CA-QC','Québec (TPS+TVQ)',0.14975,true),
  ('CA-ON','Ontario (HST)',0.13000,true),
  ('CA-BC','British Columbia (GST+PST)',0.12000,false),
  ('CA-AB','Alberta (GST)',0.05000,true),
  ('DEFAULT','Default fallback',0.00000,false)
ON CONFLICT (region_code) DO NOTHING;

-- Platform fee config (singleton)
CREATE TABLE IF NOT EXISTS public.platform_config (
  id text PRIMARY KEY DEFAULT 'default',
  service_fee_cents integer NOT NULL DEFAULT 150,
  delivery_fee_default_cents integer NOT NULL DEFAULT 850,
  delivery_provider text NOT NULL DEFAULT 'flat', -- flat | uber_direct | distance
  delivery_base_cents integer NOT NULL DEFAULT 500,
  delivery_per_km_cents integer NOT NULL DEFAULT 150,
  default_tax_region text NOT NULL DEFAULT 'CA-QC',
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.platform_config TO anon, authenticated;
GRANT ALL ON public.platform_config TO service_role;
ALTER TABLE public.platform_config ENABLE ROW LEVEL SECURITY;
CREATE POLICY platform_config_read ON public.platform_config FOR SELECT USING (true);
CREATE POLICY platform_config_admin_write ON public.platform_config FOR ALL TO authenticated
  USING (has_any_role(auth.uid(), ARRAY['admin'::app_role,'super_admin'::app_role]))
  WITH CHECK (has_any_role(auth.uid(), ARRAY['admin'::app_role,'super_admin'::app_role]));

INSERT INTO public.platform_config(id) VALUES ('default') ON CONFLICT DO NOTHING;

-- Order events timeline (structured observability)
CREATE TABLE IF NOT EXISTS public.order_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id uuid NOT NULL,
  event_type text NOT NULL,
  actor_id uuid,
  actor_role text,
  from_status text,
  to_status text,
  metadata jsonb,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.order_events TO authenticated;
GRANT ALL ON public.order_events TO service_role;
ALTER TABLE public.order_events ENABLE ROW LEVEL SECURITY;
CREATE POLICY order_events_read ON public.order_events FOR SELECT TO authenticated
  USING (
    has_any_role(auth.uid(), ARRAY['admin'::app_role,'super_admin'::app_role,'support_agent'::app_role])
    OR EXISTS (SELECT 1 FROM public.orders o WHERE o.id = order_events.order_id
      AND (o.user_id = auth.uid()
        OR EXISTS (SELECT 1 FROM public.bakeries b WHERE b.id = o.bakery_id AND b.owner_id = auth.uid())))
  );
CREATE INDEX idx_order_events_order_created ON public.order_events(order_id, created_at DESC);

-- Auto-log every order status change
CREATE OR REPLACE FUNCTION public.log_order_status_change()
RETURNS trigger LANGUAGE plpgsql SET search_path = public AS $$
BEGIN
  IF (TG_OP = 'INSERT') THEN
    INSERT INTO public.order_events(order_id,event_type,to_status,metadata)
    VALUES (NEW.id,'order.created',NEW.status::text, jsonb_build_object('total_cents',NEW.total_cents));
    RETURN NEW;
  END IF;
  IF NEW.status IS DISTINCT FROM OLD.status THEN
    INSERT INTO public.order_events(order_id,event_type,from_status,to_status)
    VALUES (NEW.id,'order.status_changed',OLD.status::text,NEW.status::text);
  END IF;
  RETURN NEW;
END $$;

DROP TRIGGER IF EXISTS trg_orders_log_status ON public.orders;
CREATE TRIGGER trg_orders_log_status AFTER INSERT OR UPDATE OF status ON public.orders
FOR EACH ROW EXECUTE FUNCTION public.log_order_status_change();
