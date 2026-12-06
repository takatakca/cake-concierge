-- INNTIME isolated-database regression checks for atomic Stripe webhook leasing.
-- Prerequisite: apply all repository migrations to an isolated test database.
-- Execute with psql -v ON_ERROR_STOP=1 -f supabase/tests/stripe_webhook_claim.sql
-- This is intentionally transactional: it creates no lasting event records.
-- NOT run on the public INNTIME database without a safe dedicated test environment.

BEGIN;
SET LOCAL ROLE service_role;

DO $test$
DECLARE
  v_event_id text := 'evt_ci_' || replace(gen_random_uuid()::text, '-', '');
  v_claim record;
  v_repeat record;
  v_retry record;
  v_expired record;
BEGIN
  IF has_function_privilege(
      'anon',
      'public.claim_stripe_webhook_event(text,text,jsonb,uuid)',
      'EXECUTE'
    ) OR has_function_privilege(
      'authenticated',
      'public.claim_stripe_webhook_event(text,text,jsonb,uuid)',
      'EXECUTE'
    ) THEN
    RAISE EXCEPTION 'Unsafe claim RPC execution permission for public callers';
  END IF;
  IF NOT has_function_privilege(
      'service_role',
      'public.claim_stripe_webhook_event(text,text,jsonb,uuid)',
      'EXECUTE'
    ) THEN
    RAISE EXCEPTION 'service_role cannot claim webhook events';
  END IF;

  SELECT * INTO v_claim FROM public.claim_stripe_webhook_event(
    v_event_id, 'payment_intent.succeeded', '{"id":"test"}'::jsonb
  );
  IF v_claim.claim_status IS DISTINCT FROM 'claimed' OR v_claim.audit_id IS NULL
     OR v_claim.claim_token IS NULL THEN
    RAISE EXCEPTION 'Initial Stripe claim failed';
  END IF;

  SELECT * INTO v_repeat FROM public.claim_stripe_webhook_event(
    v_event_id, 'payment_intent.succeeded', '{"id":"test"}'::jsonb
  );
  IF v_repeat.claim_status IS DISTINCT FROM 'busy'
     OR v_repeat.audit_id IS DISTINCT FROM v_claim.audit_id
     OR v_repeat.claim_token IS NOT NULL THEN
    RAISE EXCEPTION 'Concurrent webhook delivery was not deduplicated';
  END IF;

  UPDATE public.webhook_events
  SET status = 'failed'
  WHERE id = v_claim.audit_id AND processing_token = v_claim.claim_token;

  SELECT * INTO v_retry FROM public.claim_stripe_webhook_event(
    v_event_id, 'payment_intent.succeeded', '{"id":"retry"}'::jsonb
  );
  IF v_retry.claim_status IS DISTINCT FROM 'claimed' OR v_retry.audit_id IS DISTINCT FROM v_claim.audit_id
     OR v_retry.claim_token IS NULL OR v_retry.claim_token = v_claim.claim_token THEN
    RAISE EXCEPTION 'Failed webhook was not safely re-claimed';
  END IF;

  -- A stale first worker cannot overwrite a later retry's lease.
  UPDATE public.webhook_events
  SET status = 'processed'
  WHERE id = v_claim.audit_id AND processing_token = v_claim.claim_token;
  IF FOUND THEN
    RAISE EXCEPTION 'A stale worker overwrote the new claim';
  END IF;

  UPDATE public.webhook_events
  SET processing_started_at = now() - interval '3 minutes'
  WHERE id = v_retry.audit_id;

  SELECT * INTO v_expired FROM public.claim_stripe_webhook_event(
    v_event_id, 'payment_intent.succeeded', '{"id":"expired"}'::jsonb
  );
  IF v_expired.claim_status IS DISTINCT FROM 'claimed'
     OR v_expired.audit_id IS DISTINCT FROM v_claim.audit_id
     OR v_expired.claim_token IS NULL OR v_expired.claim_token = v_retry.claim_token THEN
    RAISE EXCEPTION 'Stale lease was not recovered';
  END IF;

  UPDATE public.webhook_events
  SET status = 'processed'
  WHERE id = v_expired.audit_id AND processing_token = v_expired.claim_token;

  SELECT * INTO v_repeat FROM public.claim_stripe_webhook_event(
    v_event_id, 'payment_intent.succeeded', '{"id":"duplicate"}'::jsonb
  );
  IF v_repeat.claim_status IS DISTINCT FROM 'processed'
     OR v_repeat.audit_id IS DISTINCT FROM v_claim.audit_id
     OR v_repeat.claim_token IS NOT NULL THEN
    RAISE EXCEPTION 'A completed webhook was not acknowledged idempotently';
  END IF;
END;
$test$;

ROLLBACK;
