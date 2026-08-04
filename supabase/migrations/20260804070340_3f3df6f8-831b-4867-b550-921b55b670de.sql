
CREATE TABLE IF NOT EXISTS public.delivery_quotes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id uuid REFERENCES public.orders(id) ON DELETE CASCADE,
  user_id uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  bakery_id uuid REFERENCES public.bakeries(id) ON DELETE SET NULL,
  provider text NOT NULL DEFAULT 'uber_direct',
  provider_quote_id text,
  is_test boolean NOT NULL DEFAULT true,
  pickup_address text NOT NULL,
  dropoff_address text NOT NULL,
  order_value_cents integer NOT NULL DEFAULT 0,
  fee_cents integer NOT NULL DEFAULT 0,
  currency text NOT NULL DEFAULT 'CAD',
  pickup_eta timestamptz,
  dropoff_eta timestamptz,
  expires_at timestamptz NOT NULL DEFAULT (now() + interval '10 minutes'),
  raw jsonb,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

GRANT SELECT ON public.delivery_quotes TO authenticated;
GRANT ALL ON public.delivery_quotes TO service_role;
ALTER TABLE public.delivery_quotes ENABLE ROW LEVEL SECURITY;

CREATE POLICY "delivery_quotes_read" ON public.delivery_quotes
FOR SELECT TO authenticated
USING (
  user_id = auth.uid()
  OR public.has_any_role(auth.uid(), ARRAY['admin','super_admin','support_agent']::app_role[])
  OR EXISTS (SELECT 1 FROM public.bakeries b WHERE b.id = delivery_quotes.bakery_id AND b.owner_id = auth.uid())
);

CREATE TRIGGER trg_delivery_quotes_updated BEFORE UPDATE ON public.delivery_quotes
FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

CREATE INDEX IF NOT EXISTS idx_delivery_quotes_order ON public.delivery_quotes(order_id);
CREATE INDEX IF NOT EXISTS idx_delivery_quotes_user ON public.delivery_quotes(user_id);

CREATE TABLE IF NOT EXISTS public.delivery_addresses (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  label text,
  street text NOT NULL,
  unit text,
  city text NOT NULL,
  province text NOT NULL,
  postal_code text NOT NULL,
  country text NOT NULL DEFAULT 'CA',
  phone text NOT NULL,
  notes text,
  lat numeric,
  lng numeric,
  is_default boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.delivery_addresses TO authenticated;
GRANT ALL ON public.delivery_addresses TO service_role;
ALTER TABLE public.delivery_addresses ENABLE ROW LEVEL SECURITY;

CREATE POLICY "delivery_addresses_own" ON public.delivery_addresses
FOR ALL TO authenticated
USING (user_id = auth.uid())
WITH CHECK (user_id = auth.uid());

CREATE TRIGGER trg_delivery_addresses_updated BEFORE UPDATE ON public.delivery_addresses
FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

ALTER TABLE public.orders
  ADD COLUMN IF NOT EXISTS tracking_token text NOT NULL DEFAULT encode(gen_random_bytes(24),'hex'),
  ADD COLUMN IF NOT EXISTS delivery_quote_id uuid REFERENCES public.delivery_quotes(id) ON DELETE SET NULL;

CREATE UNIQUE INDEX IF NOT EXISTS idx_orders_tracking_token ON public.orders(tracking_token);

ALTER TABLE public.deliveries
  ADD COLUMN IF NOT EXISTS provider text NOT NULL DEFAULT 'uber_direct',
  ADD COLUMN IF NOT EXISTS is_test boolean NOT NULL DEFAULT true,
  ADD COLUMN IF NOT EXISTS quote_id uuid REFERENCES public.delivery_quotes(id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS courier_instructions text,
  ADD COLUMN IF NOT EXISTS failure_reason text;

UPDATE public.deliveries SET status = 'delivery_pending' WHERE status IS NULL;
ALTER TABLE public.deliveries ALTER COLUMN status SET DEFAULT 'delivery_pending';

CREATE UNIQUE INDEX IF NOT EXISTS idx_deliveries_order_unique ON public.deliveries(order_id);
CREATE INDEX IF NOT EXISTS idx_delivery_events_order ON public.delivery_events(order_id);

ALTER TABLE public.deliveries DROP CONSTRAINT IF EXISTS deliveries_status_check;
ALTER TABLE public.deliveries ADD CONSTRAINT deliveries_status_check CHECK (
  status IN ('quote_requested','quote_received','delivery_pending','courier_requested','courier_assigned','courier_arriving','picked_up','in_transit','delivered','failed','cancelled','returned')
);
