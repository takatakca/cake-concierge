CREATE OR REPLACE FUNCTION public.log_order_status_change()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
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

REVOKE EXECUTE ON FUNCTION public.log_order_status_change() FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.log_order_status_change() TO service_role;