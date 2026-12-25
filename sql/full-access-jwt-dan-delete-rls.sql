-- Access level masuk ke klaim JWT dan dipakai policy DELETE.

CREATE OR REPLACE FUNCTION public.admin_atau_full_access()
RETURNS boolean
LANGUAGE sql
STABLE
SET search_path TO 'public', 'pg_temp'
AS $$
  SELECT jwt_claim('user_role') = ANY (ARRAY['admin', 'superadmin'])
      OR jwt_claim('access_level') = 'full';
$$;

DROP POLICY IF EXISTS tk_delete ON public.tickets;
CREATE POLICY tk_delete ON public.tickets
  FOR DELETE TO anon, authenticated
  USING (public.admin_atau_full_access());

DROP POLICY IF EXISTS pr_delete ON public.project_requests;
CREATE POLICY pr_delete ON public.project_requests
  FOR DELETE TO anon, authenticated
  USING (public.admin_atau_full_access());
