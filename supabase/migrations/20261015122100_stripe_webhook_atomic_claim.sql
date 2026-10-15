-- INNTIME Stripe webhook lease claim (2026-10-15)
--
-- The event_id uniqueness index was created in 20260515211025... .
-- A check-then-insert flow can process the same event twice when a failed or
-- abandoned audit row is retried by concurrent Stripe deliveries.
--
-- Claim atomically in a single PostgreSQL INSERT ... ON CONFLICT statement.
-- Renew the lease only for failed or expired rows; do not modify successful
-- records. Old claim tokens cannot mark a row processed/failed after takeover.
-- This function runs as the calling service_role; it is not exposed to users.

ALTER TABLE public.webhook_events
  ADD COLUMN IF NOT EXISTS processing_token uuid,
  ADD COLUMN IF NOT EXISTS processing_started_at timestamptz;

CREATE OR REPLACE FUNCTION public.claim_stripe_webhook_event(
  p_event_id text,
  p_event_type text,
  p_payload jsonb,
  p_related_order_id uuid DEFAULT NULL
)
RETURNS TABLE(
  claim_status text,
  audit_id uuid,
  claim_token uuid
)
LANGUAGE plpgsql
SECURITY INVOKER
SET search_path = ''
AS $$
DECLARE
  v_id uuid;
  v_token uuid;
  v_status text;
BEGIN
  IF p_event_id IS NULL OR p_event_id NOT LIKE 'evt_%'
     OR length(p_event_id) > 255 OR p_event_type IS NULL
     OR length(p_event_type) > 255 OR p_payload IS NULL THEN
    RAISE EXCEPTION 'Invalid Stripe event audit claim';
  END IF;

  INSERT INTO public.webhook_events AS existing
    (provider, event_id, event_type, payload, related_order_id,
     signature_valid, status, error, processing_token, processing_started_at)
  VALUES
    ('stripe', p_event_id, p_event_type, p_payload, p_related_order_id,
     true, 'received', NULL, gen_random_uuid(), now())
  ON CONFLICT (provider, event_id) WHERE event_id IS NOT NULL
  DO UPDATE SET
    status = 'received',
    error = NULL,
    payload = EXCLUDED.payload,
    event_type = EXCLUDED.event_type,
    related_order_id = EXCLUDED.related_order_id,
    signature_valid = true,
    processing_token = gen_random_uuid(),
    processing_started_at = now()
  WHERE existing.status = 'failed'
     OR (
       existing.status = 'received'
       AND COALESCE(existing.processing_started_at, existing.created_at)
           < now() - interval '2 minutes'
     )
  RETURNING existing.id, existing.processing_token
    INTO v_id, v_token;

  IF v_id IS NOT NULL THEN
    RETURN QUERY SELECT 'claimed'::text, v_id, v_token;
    RETURN;
  END IF;

  SELECT e.id, e.status INTO v_id, v_status
  FROM public.webhook_events e
  WHERE e.provider = 'stripe' AND e.event_id = p_event_id;

  IF v_id IS NULL THEN
    RAISE EXCEPTION 'Stripe event claim disappeared';
  END IF;

  RETURN QUERY SELECT
    CASE WHEN v_status = 'processed' THEN 'processed' ELSE 'busy' END,
    v_id, NULL::uuid;
END;
$$;

-- SECURITY INVOKER + explicit grants: even a signed-in user must not be able to
-- spoof a Stripe event, acquire a claim, or see cross-customer event payloads.
REVOKE ALL ON FUNCTION public.claim_stripe_webhook_event(text,text,jsonb,uuid)
  FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.claim_stripe_webhook_event(text,text,jsonb,uuid)
  TO service_role;

COMMENT ON FUNCTION public.claim_stripe_webhook_event(text,text,jsonb,uuid)
  IS 'Server-only atomic Stripe webhook idempotency lease; requires verified signature in HTTP handler.';
