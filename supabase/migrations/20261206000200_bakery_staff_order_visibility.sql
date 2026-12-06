-- The vendor dashboard first reads the order with the signed-in user's RLS
-- session and then verifies their bakery membership before a server mutation.
CREATE POLICY orders_assigned_staff_read ON public.orders
FOR SELECT TO authenticated
USING (EXISTS (
  SELECT 1 FROM public.bakery_staff AS staff
  WHERE staff.user_id = (SELECT auth.uid()) AND staff.bakery_id = orders.bakery_id
));
