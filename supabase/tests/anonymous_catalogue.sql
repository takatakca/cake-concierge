BEGIN;
INSERT INTO public.bakeries(id,slug,name,active) VALUES
  ('b0100000-0000-4000-8000-000000000001','ci-public-catalogue','Public fixture',true),
  ('b0100000-0000-4000-8000-000000000002','ci-private-catalogue','Private fixture',false);
INSERT INTO public.products(id,bakery_id,slug,name,base_price_cents,active) VALUES
  ('c0100000-0000-4000-8000-000000000001','b0100000-0000-4000-8000-000000000001','one','One',100,true),
  ('c0100000-0000-4000-8000-000000000002','b0100000-0000-4000-8000-000000000001','two','Two',100,false),
  ('c0100000-0000-4000-8000-000000000003','b0100000-0000-4000-8000-000000000002','three','Three',100,true);
INSERT INTO public.product_variants(product_id,label,price_cents,active)
  SELECT id,'CI public visibility',100,true FROM public.products WHERE id::text LIKE 'c0100000-%';
INSERT INTO public.product_variants(product_id,label,price_cents,active)
  VALUES ('c0100000-0000-4000-8000-000000000001','CI hidden size',100,false);

SET LOCAL ROLE anon;
DO $$
BEGIN
  IF (SELECT count(*) FROM public.bakeries WHERE id::text LIKE 'b0100000-%') <> 1
     OR (SELECT count(*) FROM public.products WHERE id::text LIKE 'c0100000-%') <> 1
     OR (SELECT count(*) FROM public.product_variants WHERE product_id::text LIKE 'c0100000-%') <> 1 THEN
    RAISE EXCEPTION 'Anonymous catalogue visibility differs from published inventory';
  END IF;
END $$;
ROLLBACK;
