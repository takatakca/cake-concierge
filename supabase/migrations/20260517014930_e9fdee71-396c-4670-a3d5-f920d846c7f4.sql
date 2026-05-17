
-- has_any_role helper
CREATE OR REPLACE FUNCTION public.has_any_role(_user_id uuid, _roles app_role[])
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.user_roles
    WHERE user_id = _user_id AND role = ANY(_roles)
  )
$$;

REVOKE EXECUTE ON FUNCTION public.has_any_role(uuid, app_role[]) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.has_any_role(uuid, app_role[]) TO authenticated;

-- bakery_staff table
CREATE TABLE IF NOT EXISTS public.bakery_staff (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  bakery_id uuid NOT NULL,
  user_id uuid NOT NULL,
  staff_role text NOT NULL DEFAULT 'staff',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (bakery_id, user_id)
);

CREATE INDEX IF NOT EXISTS idx_bakery_staff_user ON public.bakery_staff(user_id);
CREATE INDEX IF NOT EXISTS idx_bakery_staff_bakery ON public.bakery_staff(bakery_id);

ALTER TABLE public.bakery_staff ENABLE ROW LEVEL SECURITY;

CREATE POLICY bakery_staff_select
ON public.bakery_staff FOR SELECT TO authenticated
USING (
  user_id = auth.uid()
  OR public.has_any_role(auth.uid(), ARRAY['admin','super_admin','support_agent']::app_role[])
  OR EXISTS (SELECT 1 FROM public.bakeries b WHERE b.id = bakery_staff.bakery_id AND b.owner_id = auth.uid())
);

CREATE POLICY bakery_staff_insert
ON public.bakery_staff FOR INSERT TO authenticated
WITH CHECK (
  public.has_any_role(auth.uid(), ARRAY['admin','super_admin']::app_role[])
  OR EXISTS (SELECT 1 FROM public.bakeries b WHERE b.id = bakery_staff.bakery_id AND b.owner_id = auth.uid())
);

CREATE POLICY bakery_staff_update
ON public.bakery_staff FOR UPDATE TO authenticated
USING (
  public.has_any_role(auth.uid(), ARRAY['admin','super_admin']::app_role[])
  OR EXISTS (SELECT 1 FROM public.bakeries b WHERE b.id = bakery_staff.bakery_id AND b.owner_id = auth.uid())
);

CREATE POLICY bakery_staff_delete
ON public.bakery_staff FOR DELETE TO authenticated
USING (
  public.has_any_role(auth.uid(), ARRAY['admin','super_admin']::app_role[])
  OR EXISTS (SELECT 1 FROM public.bakeries b WHERE b.id = bakery_staff.bakery_id AND b.owner_id = auth.uid())
);

CREATE TRIGGER bakery_staff_set_updated_at
BEFORE UPDATE ON public.bakery_staff
FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- otp_attempts table
CREATE TABLE IF NOT EXISTS public.otp_attempts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  identifier text NOT NULL,
  ip_address text,
  attempt_type text NOT NULL DEFAULT 'send',
  success boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_otp_attempts_identifier_created ON public.otp_attempts(identifier, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_otp_attempts_ip_created ON public.otp_attempts(ip_address, created_at DESC);

ALTER TABLE public.otp_attempts ENABLE ROW LEVEL SECURITY;

CREATE POLICY otp_attempts_admin_read
ON public.otp_attempts FOR SELECT TO authenticated
USING (public.has_any_role(auth.uid(), ARRAY['admin','super_admin','support_agent']::app_role[]));
