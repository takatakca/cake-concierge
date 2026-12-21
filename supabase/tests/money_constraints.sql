-- Fictitious data, transaction-local. Negative amounts and bad quantities must be refused.
BEGIN;
INSERT INTO auth.users (id, email) VALUES ('a0000000-0000-4000-8000-0000000000c1', 'money@example.invalid');
INSERT INTO public.bakeries (id, slug, name) VALUES ('b0000000-0000-4000-8000-0000000000c1', 'ci-money', 'CI money');
SET LOCAL ROLE service_role;
DO $test$
DECLARE refused int := 0;
BEGIN
  BEGIN
    INSERT INTO public.orders(user_id,bakery_id,subtotal_cents,delivery_fee_cents,service_fee_cents,tax_cents,tip_cents,total_cents,delivery_address)
    VALUES ('a0000000-0000-4000-8000-0000000000c1','b0000000-0000-4000-8000-0000000000c1',1000,0,0,0,0,-1,'x');
    RAISE EXCEPTION 'negative total accepted';
  EXCEPTION WHEN check_violation THEN refused := refused + 1; END;
  BEGIN
    INSERT INTO public.orders(user_id,bakery_id,subtotal_cents,delivery_fee_cents,service_fee_cents,tax_cents,tip_cents,total_cents,delivery_address)
    VALUES ('a0000000-0000-4000-8000-0000000000c1','b0000000-0000-4000-8000-0000000000c1',-500,0,0,0,0,500,'x');
    RAISE EXCEPTION 'negative subtotal accepted';
  EXCEPTION WHEN check_violation THEN refused := refused + 1; END;
  INSERT INTO public.orders(user_id,bakery_id,subtotal_cents,delivery_fee_cents,service_fee_cents,tax_cents,tip_cents,total_cents,delivery_address)
  VALUES ('a0000000-0000-4000-8000-0000000000c1','b0000000-0000-4000-8000-0000000000c1',1000,0,0,0,0,1000,'x');
  IF refused <> 2 THEN RAISE EXCEPTION 'expected 2 refusals, got %', refused; END IF;
END $test$;
ROLLBACK;
