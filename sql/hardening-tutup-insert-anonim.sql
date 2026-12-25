-- Penutupan policy INSERT dan UPDATE tanpa syarat.

DROP POLICY IF EXISTS "audit_trail_tambah" ON public.audit_trail;
CREATE POLICY "audit_trail_tambah" ON public.audit_trail
  FOR INSERT WITH CHECK (user_id = jwt_claim('sub'::text));

DROP POLICY IF EXISTS "al_tambah" ON public.activity_logs;
CREATE POLICY "al_tambah" ON public.activity_logs
  FOR INSERT WITH CHECK (jwt_claim('sub'::text) <> '');
DROP POLICY IF EXISTS "allow_insert_activity_logs" ON public.activity_logs;

DROP POLICY IF EXISTS "anon_insert_only" ON public.incentive_splits;
CREATE POLICY "anon_insert_only" ON public.incentive_splits
  FOR INSERT WITH CHECK (jwt_claim('sub'::text) <> '');

DROP POLICY IF EXISTS "users_daftar" ON public.users;

DROP POLICY IF EXISTS "nt_own" ON public.notifications;

CREATE POLICY "nt_select" ON public.notifications
  FOR SELECT USING (user_id = jwt_claim('sub'::text) OR admin_atau_full_access());

CREATE POLICY "nt_insert" ON public.notifications
  FOR INSERT WITH CHECK (jwt_claim('sub'::text) <> '');

CREATE POLICY "nt_update" ON public.notifications
  FOR UPDATE
  USING (user_id = jwt_claim('sub'::text) OR admin_atau_full_access())
  WITH CHECK (user_id = jwt_claim('sub'::text) OR admin_atau_full_access());

CREATE POLICY "nt_delete" ON public.notifications
  FOR DELETE USING (user_id = jwt_claim('sub'::text) OR admin_atau_full_access());
