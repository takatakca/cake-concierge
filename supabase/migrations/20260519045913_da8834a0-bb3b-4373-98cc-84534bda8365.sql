
CREATE TABLE IF NOT EXISTS public.auth_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid,
  event_type text NOT NULL,
  identifier text,
  ip_address text,
  user_agent text,
  success boolean NOT NULL DEFAULT true,
  metadata jsonb,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS auth_events_user_id_idx ON public.auth_events(user_id);
CREATE INDEX IF NOT EXISTS auth_events_created_at_idx ON public.auth_events(created_at DESC);
CREATE INDEX IF NOT EXISTS auth_events_event_type_idx ON public.auth_events(event_type);

ALTER TABLE public.auth_events ENABLE ROW LEVEL SECURITY;

CREATE POLICY "auth_events_admin_read"
  ON public.auth_events
  FOR SELECT
  TO authenticated
  USING (public.has_any_role(auth.uid(), ARRAY['admin','super_admin','support_agent']::app_role[]));
