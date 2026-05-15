CREATE TABLE public.webhook_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  provider text NOT NULL,
  event_type text,
  event_id text,
  signature_valid boolean NOT NULL DEFAULT false,
  status text NOT NULL DEFAULT 'received',
  payload jsonb,
  error text,
  related_order_id uuid,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX idx_webhook_events_provider_created ON public.webhook_events(provider, created_at DESC);
CREATE INDEX idx_webhook_events_related_order ON public.webhook_events(related_order_id);
CREATE UNIQUE INDEX idx_webhook_events_provider_event_id ON public.webhook_events(provider, event_id) WHERE event_id IS NOT NULL;

ALTER TABLE public.webhook_events ENABLE ROW LEVEL SECURITY;

CREATE POLICY "webhook_events_admin_read" ON public.webhook_events
  FOR SELECT TO authenticated
  USING (public.has_role(auth.uid(), 'admin'));