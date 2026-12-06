-- The application calculates prices and verifies customer/operator identity on the server.
-- Keep reads under the existing RLS policies. Only the trusted server writes order data.
REVOKE INSERT, UPDATE, DELETE, TRUNCATE ON public.orders, public.order_items, public.order_item_modifiers
  FROM PUBLIC, anon, authenticated;

CREATE FUNCTION public.create_checkout_order(p_order jsonb, p_items jsonb)
RETURNS TABLE(id uuid, status public.order_status, tracking_token text)
LANGUAGE plpgsql SECURITY INVOKER SET search_path = '' AS $$
DECLARE
  input public.orders := jsonb_populate_record(NULL::public.orders, p_order);
  created public.orders;
  line jsonb;
  item_id uuid;
BEGIN
  IF jsonb_typeof(p_items) IS DISTINCT FROM 'array' OR jsonb_array_length(p_items) NOT BETWEEN 1 AND 50 THEN
    RAISE EXCEPTION 'invalid_checkout_items';
  END IF;

  INSERT INTO public.orders(user_id, bakery_id, subtotal_cents, delivery_fee_cents, service_fee_cents,
      tax_cents, tip_cents, total_cents, customer_name, customer_phone, delivery_address, delivery_notes,
      scheduled_for, idempotency_key, delivery_quote_id)
    VALUES (input.user_id, input.bakery_id, input.subtotal_cents, input.delivery_fee_cents, input.service_fee_cents,
      input.tax_cents, input.tip_cents, input.total_cents, input.customer_name, input.customer_phone,
      input.delivery_address, input.delivery_notes, input.scheduled_for, input.idempotency_key, input.delivery_quote_id)
    RETURNING * INTO created;

  IF created.delivery_quote_id IS NOT NULL THEN
    UPDATE public.delivery_quotes AS q SET order_id = created.id
    WHERE q.id = created.delivery_quote_id AND q.order_id IS NULL
      AND q.user_id = created.user_id AND (q.bakery_id IS NULL OR q.bakery_id = created.bakery_id)
      AND q.expires_at > clock_timestamp() AND q.order_value_cents = created.subtotal_cents
      AND q.fee_cents = created.delivery_fee_cents AND btrim(q.dropoff_address) = btrim(created.delivery_address);
    IF NOT FOUND THEN RAISE EXCEPTION 'checkout_quote_unavailable'; END IF;
  END IF;

  FOR line IN SELECT value FROM jsonb_array_elements(p_items) LOOP
    INSERT INTO public.order_items(order_id, product_id, variant_id, name_snapshot, variant_snapshot,
      unit_price_cents, quantity, message)
    SELECT created.id, i.product_id, i.variant_id, i.name_snapshot, i.variant_snapshot, i.unit_price_cents,
      i.quantity, i.message FROM jsonb_populate_record(NULL::public.order_items, line) AS i
    RETURNING public.order_items.id INTO item_id;

    INSERT INTO public.order_item_modifiers(order_item_id, modifier_id, label_snapshot, unit_price_cents, quantity)
    SELECT item_id, m.modifier_id, m.label_snapshot, m.unit_price_cents, m.quantity
    FROM jsonb_populate_recordset(NULL::public.order_item_modifiers, line->'modifiers') AS m;
  END LOOP;

  RETURN QUERY SELECT created.id, created.status, created.tracking_token;
END;
$$;

REVOKE ALL ON FUNCTION public.create_checkout_order(jsonb,jsonb) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.create_checkout_order(jsonb,jsonb) TO service_role;
