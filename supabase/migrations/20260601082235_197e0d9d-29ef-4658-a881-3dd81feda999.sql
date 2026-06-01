-- Extend order_status enum (idempotent)
DO $$ BEGIN
  ALTER TYPE order_status ADD VALUE IF NOT EXISTS 'paid';
  ALTER TYPE order_status ADD VALUE IF NOT EXISTS 'vendor_pending';
  ALTER TYPE order_status ADD VALUE IF NOT EXISTS 'preparing';
  ALTER TYPE order_status ADD VALUE IF NOT EXISTS 'ready_for_pickup';
  ALTER TYPE order_status ADD VALUE IF NOT EXISTS 'courier_requested';
  ALTER TYPE order_status ADD VALUE IF NOT EXISTS 'courier_assigned';
  ALTER TYPE order_status ADD VALUE IF NOT EXISTS 'picked_up';
  ALTER TYPE order_status ADD VALUE IF NOT EXISTS 'delivered';
  ALTER TYPE order_status ADD VALUE IF NOT EXISTS 'payment_failed';
  ALTER TYPE order_status ADD VALUE IF NOT EXISTS 'refunded';
  ALTER TYPE order_status ADD VALUE IF NOT EXISTS 'failed_delivery';
  ALTER TYPE order_status ADD VALUE IF NOT EXISTS 'cancelled';
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

-- Add new columns to orders
ALTER TABLE public.orders
  ADD COLUMN IF NOT EXISTS tip_cents integer NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS discount_cents integer NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS idempotency_key text UNIQUE,
  ADD COLUMN IF NOT EXISTS paid_at timestamptz,
  ADD COLUMN IF NOT EXISTS cancelled_at timestamptz;

-- State machine validation trigger
CREATE OR REPLACE FUNCTION public.validate_order_status_transition()
RETURNS trigger LANGUAGE plpgsql SET search_path = public AS $$
DECLARE
  allowed text[];
BEGIN
  IF OLD.status = NEW.status THEN RETURN NEW; END IF;
  allowed := CASE OLD.status::text
    WHEN 'pending_payment' THEN ARRAY['paid','payment_failed','cancelled']
    WHEN 'paid' THEN ARRAY['vendor_pending','refunded','cancelled']
    WHEN 'vendor_pending' THEN ARRAY['preparing','cancelled','refunded']
    WHEN 'preparing' THEN ARRAY['ready_for_pickup','cancelled','refunded']
    WHEN 'ready_for_pickup' THEN ARRAY['courier_requested','cancelled','refunded']
    WHEN 'courier_requested' THEN ARRAY['courier_assigned','failed_delivery','refunded']
    WHEN 'courier_assigned' THEN ARRAY['picked_up','failed_delivery','refunded']
    WHEN 'picked_up' THEN ARRAY['delivered','failed_delivery']
    WHEN 'payment_failed' THEN ARRAY['pending_payment','cancelled']
    ELSE ARRAY[]::text[]
  END;
  IF NOT (NEW.status::text = ANY(allowed)) THEN
    RAISE EXCEPTION 'Invalid order status transition: % -> %', OLD.status, NEW.status;
  END IF;
  RETURN NEW;
END $$;

DROP TRIGGER IF EXISTS trg_validate_order_status ON public.orders;
CREATE TRIGGER trg_validate_order_status
  BEFORE UPDATE OF status ON public.orders
  FOR EACH ROW EXECUTE FUNCTION public.validate_order_status_transition();

-- payments
CREATE TABLE IF NOT EXISTS public.payments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id uuid NOT NULL,
  stripe_payment_intent_id text UNIQUE,
  stripe_charge_id text,
  status text NOT NULL DEFAULT 'pending',
  amount_cents integer NOT NULL,
  currency text NOT NULL DEFAULT 'CAD',
  receipt_url text,
  payment_method_type text,
  failure_code text,
  failure_message text,
  raw jsonb,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.payments TO authenticated;
GRANT ALL ON public.payments TO service_role;
ALTER TABLE public.payments ENABLE ROW LEVEL SECURITY;
CREATE POLICY payments_read ON public.payments FOR SELECT TO authenticated USING (
  EXISTS (SELECT 1 FROM orders o WHERE o.id = payments.order_id AND (
    o.user_id = auth.uid()
    OR has_any_role(auth.uid(), ARRAY['admin'::app_role,'super_admin'::app_role,'support_agent'::app_role])
    OR EXISTS (SELECT 1 FROM bakeries b WHERE b.id = o.bakery_id AND b.owner_id = auth.uid())
  ))
);
CREATE TRIGGER trg_payments_updated_at BEFORE UPDATE ON public.payments
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- payment_attempts
CREATE TABLE IF NOT EXISTS public.payment_attempts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id uuid NOT NULL,
  stripe_payment_intent_id text,
  status text NOT NULL,
  amount_cents integer NOT NULL,
  failure_code text,
  failure_message text,
  ip_address text,
  user_agent text,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.payment_attempts TO authenticated;
GRANT ALL ON public.payment_attempts TO service_role;
ALTER TABLE public.payment_attempts ENABLE ROW LEVEL SECURITY;
CREATE POLICY payment_attempts_read ON public.payment_attempts FOR SELECT TO authenticated USING (
  has_any_role(auth.uid(), ARRAY['admin'::app_role,'super_admin'::app_role,'support_agent'::app_role])
  OR EXISTS (SELECT 1 FROM orders o WHERE o.id = payment_attempts.order_id AND o.user_id = auth.uid())
);

-- refunds
CREATE TABLE IF NOT EXISTS public.refunds (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id uuid NOT NULL,
  payment_id uuid,
  stripe_refund_id text UNIQUE,
  amount_cents integer NOT NULL,
  reason text,
  status text NOT NULL DEFAULT 'pending',
  initiated_by uuid,
  raw jsonb,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.refunds TO authenticated;
GRANT ALL ON public.refunds TO service_role;
ALTER TABLE public.refunds ENABLE ROW LEVEL SECURITY;
CREATE POLICY refunds_read ON public.refunds FOR SELECT TO authenticated USING (
  has_any_role(auth.uid(), ARRAY['admin'::app_role,'super_admin'::app_role,'support_agent'::app_role])
  OR EXISTS (SELECT 1 FROM orders o WHERE o.id = refunds.order_id AND o.user_id = auth.uid())
);
CREATE TRIGGER trg_refunds_updated_at BEFORE UPDATE ON public.refunds
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- disputes
CREATE TABLE IF NOT EXISTS public.disputes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id uuid,
  payment_id uuid,
  stripe_dispute_id text UNIQUE,
  amount_cents integer NOT NULL,
  reason text,
  status text NOT NULL,
  evidence_due_by timestamptz,
  raw jsonb,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.disputes TO authenticated;
GRANT ALL ON public.disputes TO service_role;
ALTER TABLE public.disputes ENABLE ROW LEVEL SECURITY;
CREATE POLICY disputes_admin_read ON public.disputes FOR SELECT TO authenticated USING (
  has_any_role(auth.uid(), ARRAY['admin'::app_role,'super_admin'::app_role,'support_agent'::app_role])
);
CREATE TRIGGER trg_disputes_updated_at BEFORE UPDATE ON public.disputes
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- delivery_events (audit trail for Uber Direct lifecycle)
CREATE TABLE IF NOT EXISTS public.delivery_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  delivery_id uuid,
  order_id uuid NOT NULL,
  event_type text NOT NULL,
  status text,
  payload jsonb,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.delivery_events TO authenticated;
GRANT ALL ON public.delivery_events TO service_role;
ALTER TABLE public.delivery_events ENABLE ROW LEVEL SECURITY;
CREATE POLICY delivery_events_read ON public.delivery_events FOR SELECT TO authenticated USING (
  EXISTS (SELECT 1 FROM orders o WHERE o.id = delivery_events.order_id AND (
    o.user_id = auth.uid()
    OR has_any_role(auth.uid(), ARRAY['admin'::app_role,'super_admin'::app_role,'support_agent'::app_role])
    OR EXISTS (SELECT 1 FROM bakeries b WHERE b.id = o.bakery_id AND b.owner_id = auth.uid())
  ))
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_payments_order ON public.payments(order_id);
CREATE INDEX IF NOT EXISTS idx_refunds_order ON public.refunds(order_id);
CREATE INDEX IF NOT EXISTS idx_payment_attempts_order ON public.payment_attempts(order_id);
CREATE INDEX IF NOT EXISTS idx_delivery_events_order ON public.delivery_events(order_id);
CREATE INDEX IF NOT EXISTS idx_webhook_events_provider_event ON public.webhook_events(provider, event_id);
