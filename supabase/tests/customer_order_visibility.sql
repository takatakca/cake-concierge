-- Disposable local Supabase database only. Each identity has exactly one
-- expected order among the two fixtures. All data is rolled back.
BEGIN;

INSERT INTO auth.users (id, email) VALUES
  ('00000000-0000-4000-8000-000000000001', 'buyer-a@example.invalid'),
  ('00000000-0000-4000-8000-000000000002', 'buyer-b@example.invalid'),
  ('00000000-0000-4000-8000-000000000003', 'owner-a@example.invalid'),
  ('00000000-0000-4000-8000-000000000004', 'owner-b@example.invalid'),
  ('00000000-0000-4000-8000-000000000005', 'staff-a@example.invalid'),
  ('00000000-0000-4000-8000-000000000006', 'staff-b@example.invalid');

INSERT INTO public.bakeries (id, owner_id, slug, name) VALUES
  ('10000000-0000-4000-8000-000000000001', '00000000-0000-4000-8000-000000000003', 'ci-bakery-a', 'CI Bakery A'),
  ('10000000-0000-4000-8000-000000000002', '00000000-0000-4000-8000-000000000004', 'ci-bakery-b', 'CI Bakery B');

INSERT INTO public.bakery_staff (user_id, bakery_id) VALUES
  ('00000000-0000-4000-8000-000000000005', '10000000-0000-4000-8000-000000000001'),
  ('00000000-0000-4000-8000-000000000006', '10000000-0000-4000-8000-000000000002');

INSERT INTO public.orders (id, user_id, bakery_id) VALUES
  ('20000000-0000-4000-8000-000000000001', '00000000-0000-4000-8000-000000000001', '10000000-0000-4000-8000-000000000001'),
  ('20000000-0000-4000-8000-000000000002', '00000000-0000-4000-8000-000000000002', '10000000-0000-4000-8000-000000000002');

SET LOCAL ROLE authenticated;
DO $test$
DECLARE
  actor record;
  visible_orders uuid[];
  order_a uuid := '20000000-0000-4000-8000-000000000001';
  order_b uuid := '20000000-0000-4000-8000-000000000002';
BEGIN
  FOR actor IN SELECT * FROM (VALUES
    ('00000000-0000-4000-8000-000000000001', order_a),
    ('00000000-0000-4000-8000-000000000002', order_b),
    ('00000000-0000-4000-8000-000000000003', order_a),
    ('00000000-0000-4000-8000-000000000004', order_b),
    ('00000000-0000-4000-8000-000000000005', order_a),
    ('00000000-0000-4000-8000-000000000006', order_b)
  ) AS identities(subject, expected_order)
  LOOP
    PERFORM set_config('request.jwt.claim.sub', actor.subject, true);
    SELECT array_agg(id ORDER BY id) INTO visible_orders
      FROM public.orders WHERE id IN (order_a, order_b);
    IF visible_orders IS DISTINCT FROM ARRAY[actor.expected_order] THEN
      RAISE EXCEPTION 'Order visibility did not match the expected customer, owner or assigned bakery staff member';
    END IF;
  END LOOP;
END;
$test$;
ROLLBACK;
