-- All fixtures are transaction-local on the CI database.
BEGIN;
INSERT INTO auth.users (id, email) VALUES ('a0000000-0000-4000-8000-000000000001', 'checkout@example.invalid');
INSERT INTO public.bakeries (id, slug, name) VALUES ('b0000000-0000-4000-8000-000000000001', 'ci-checkout','CI checkout');

SET LOCAL ROLE service_role;
DO $test$
DECLARE
  customer uuid := 'a0000000-0000-4000-8000-000000000001';
  bakery uuid := 'b0000000-0000-4000-8000-000000000001';
  quote uuid;
  placed record;
  basket jsonb;
  lines jsonb := '[{"name_snapshot":"Cake","unit_price_cents":1000,"quantity":1,"modifiers":[]},
    {"name_snapshot":"Cake","unit_price_cents":1200,"quantity":1,"modifiers":[
      {"modifier_id":"icing","label_snapshot":"Icing","unit_price_cents":200,"quantity":1}]}]';
  caller text;
  table_name text;
BEGIN
  FOREACH caller IN ARRAY ARRAY['anon','authenticated'] LOOP
    IF has_function_privilege(caller,'public.create_checkout_order(jsonb,jsonb)','EXECUTE') THEN
      RAISE EXCEPTION 'Unexpected checkout RPC grant on %', caller;
    END IF;
    FOREACH table_name IN ARRAY ARRAY['public.orders','public.order_items','public.order_item_modifiers'] LOOP
      IF has_table_privilege(caller,table_name,'INSERT,UPDATE,DELETE,TRUNCATE') THEN
        RAISE EXCEPTION 'Unexpected direct write grant on % for %', table_name, caller;
      END IF;
    END LOOP;
  END LOOP;
  INSERT INTO public.delivery_quotes(user_id,bakery_id,pickup_address,dropoff_address,order_value_cents,fee_cents)
    VALUES (customer,bakery,'Store','Destination',2200,300) RETURNING id INTO quote;
  basket := jsonb_build_object('user_id',customer,'bakery_id',bakery,'subtotal_cents',2200,
    'delivery_fee_cents',300,'service_fee_cents',0,'tax_cents',0,'tip_cents',0,'total_cents',2500,
    'delivery_address','Destination','idempotency_key','ci-atomic-checkout','delivery_quote_id',quote);

  -- A constraint error on the final modifier must roll back the order, quote and earlier lines.
  BEGIN
    PERFORM public.create_checkout_order(basket,jsonb_set(lines,'{1,modifiers,0,quantity}','0'));
    RAISE EXCEPTION 'Invalid line modifier unexpectedly succeeded';
  EXCEPTION WHEN check_violation THEN NULL;
  END;
  IF EXISTS (SELECT 1 FROM public.orders WHERE user_id=customer)
     OR EXISTS (SELECT 1 FROM public.delivery_quotes WHERE id=quote AND order_id IS NOT NULL) THEN
    RAISE EXCEPTION 'Failed checkout left partial data';
  END IF;

  SELECT * INTO STRICT placed FROM public.create_checkout_order(basket,lines);
  IF placed.status IS DISTINCT FROM 'pending_payment' OR placed.tracking_token IS NULL
     OR (SELECT order_id FROM public.delivery_quotes WHERE id=quote) IS DISTINCT FROM placed.id
     OR (SELECT count(*) FROM public.order_items WHERE order_id=placed.id) <> 2
     OR (SELECT count(*) FROM public.order_item_modifiers m JOIN public.order_items i ON i.id=m.order_item_id
       WHERE i.order_id=placed.id AND i.unit_price_cents=1200 AND m.modifier_id='icing') <> 1 THEN
    RAISE EXCEPTION 'Order, quote or line association mismatch';
  END IF;

  BEGIN
    PERFORM public.create_checkout_order(basket || '{"idempotency_key":"second-cart"}',lines);
    RAISE EXCEPTION 'A consumed quote was reused';
  EXCEPTION WHEN raise_exception THEN
    IF SQLERRM <> 'checkout_quote_unavailable' THEN RAISE; END IF;
  END;
  IF (SELECT count(*) FROM public.orders WHERE user_id=customer) <> 1 THEN
    RAISE EXCEPTION 'A second order survived the rejected quote';
  END IF;
END;
$test$;
ROLLBACK;
