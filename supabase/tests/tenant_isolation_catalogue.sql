-- Fictitious data only. Two bakeries with different owners must not touch each other's catalogue.
BEGIN;
INSERT INTO auth.users(id,email) VALUES
  ('a0200000-0000-4000-8000-0000000000a1','owner-a@example.invalid'),
  ('a0200000-0000-4000-8000-0000000000b1','owner-b@example.invalid');
INSERT INTO public.bakeries(id,slug,name,active,owner_id) VALUES
  ('b0200000-0000-4000-8000-00000000000a','ci-tenant-a','Fixture A',true,'a0200000-0000-4000-8000-0000000000a1'),
  ('b0200000-0000-4000-8000-00000000000b','ci-tenant-b','Fixture B',true,'a0200000-0000-4000-8000-0000000000b1');
INSERT INTO public.products(id,bakery_id,slug,name,base_price_cents,active) VALUES
  ('c0200000-0000-4000-8000-00000000000a','b0200000-0000-4000-8000-00000000000a','pa','A',100,true),
  ('c0200000-0000-4000-8000-00000000000b','b0200000-0000-4000-8000-00000000000b','pb','B',100,true);
INSERT INTO public.product_variants(product_id,label,price_cents,active) VALUES
  ('c0200000-0000-4000-8000-00000000000b','B size',100,true);
INSERT INTO auth.users(id,email) VALUES ('a0200000-0000-4000-8000-0000000000c1','visitor@example.invalid');
INSERT INTO public.bakeries(id,slug,name,active) VALUES ('b0200000-0000-4000-8000-00000000000c','ci-tenant-inactive','Inactive',false);
INSERT INTO public.products(id,bakery_id,slug,name,base_price_cents,active) VALUES
  ('c0200000-0000-4000-8000-00000000000c','b0200000-0000-4000-8000-00000000000c','pc','C',100,true);

SET LOCAL ROLE authenticated;
SELECT set_config('request.jwt.claim.sub','a0200000-0000-4000-8000-0000000000a1',true);
DO $test$
DECLARE changed int;
BEGIN
  UPDATE public.products SET base_price_cents=1 WHERE id='c0200000-0000-4000-8000-00000000000b';
  GET DIAGNOSTICS changed = ROW_COUNT;
  IF changed <> 0 THEN RAISE EXCEPTION 'Owner A changed bakery B product price'; END IF;
  UPDATE public.product_variants SET price_cents=1 WHERE product_id='c0200000-0000-4000-8000-00000000000b';
  GET DIAGNOSTICS changed = ROW_COUNT;
  IF changed <> 0 THEN RAISE EXCEPTION 'Owner A changed bakery B variant price'; END IF;
  DELETE FROM public.products WHERE id='c0200000-0000-4000-8000-00000000000b';
  GET DIAGNOSTICS changed = ROW_COUNT;
  IF changed <> 0 THEN RAISE EXCEPTION 'Owner A deleted bakery B product'; END IF;
  BEGIN
    INSERT INTO public.products(bakery_id,slug,name,base_price_cents) VALUES ('b0200000-0000-4000-8000-00000000000b','x','X',1);
    RAISE EXCEPTION 'Owner A inserted into bakery B';
  EXCEPTION WHEN insufficient_privilege THEN NULL;
  END;
  UPDATE public.products SET base_price_cents=150 WHERE id='c0200000-0000-4000-8000-00000000000a';
  GET DIAGNOSTICS changed = ROW_COUNT;
  IF changed <> 1 THEN RAISE EXCEPTION 'Owner A could not manage own product'; END IF;
END
$test$;
RESET ROLE;
SET LOCAL ROLE authenticated;
SELECT set_config('request.jwt.claim.sub','a0200000-0000-4000-8000-0000000000c1',true);
DO $vis$
BEGIN
  IF EXISTS (SELECT 1 FROM public.products WHERE id='c0200000-0000-4000-8000-00000000000c') THEN
    RAISE EXCEPTION 'A signed-in visitor can read the catalogue of an inactive bakery';
  END IF;
END
$vis$;
ROLLBACK;
SELECT 'tenant_isolation_catalogue: PASS' AS result;
