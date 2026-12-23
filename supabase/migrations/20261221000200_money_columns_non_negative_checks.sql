-- Defense in depth: the trusted server computes prices, but the database refused nothing.
-- Negative amounts or non-positive quantities could be stored if the server ever had a bug.
-- Added NOT VALID so existing production rows are not scanned or rejected; every new or
-- updated row is checked. Run ALTER TABLE ... VALIDATE CONSTRAINT after auditing live data.
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'orders_money_non_negative') THEN
    ALTER TABLE public.orders ADD CONSTRAINT orders_money_non_negative CHECK (
      subtotal_cents >= 0 AND delivery_fee_cents >= 0 AND service_fee_cents >= 0
      AND tax_cents >= 0 AND tip_cents >= 0 AND discount_cents >= 0 AND total_cents >= 0) NOT VALID;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'order_items_amounts_valid') THEN
    ALTER TABLE public.order_items ADD CONSTRAINT order_items_amounts_valid CHECK (
      unit_price_cents >= 0 AND quantity > 0) NOT VALID;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'order_item_modifiers_price_non_negative') THEN
    ALTER TABLE public.order_item_modifiers ADD CONSTRAINT order_item_modifiers_price_non_negative CHECK (
      unit_price_cents >= 0) NOT VALID;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'payments_amount_non_negative') THEN
    ALTER TABLE public.payments ADD CONSTRAINT payments_amount_non_negative CHECK (amount_cents >= 0) NOT VALID;
  END IF;
END $$;
