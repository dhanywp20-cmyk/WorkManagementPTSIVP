-- Learning Center dan KPI Team: tulis dan hapus khusus Admin / Full Access.

DROP POLICY IF EXISTS lcm_tulis ON public.lc_materials;
CREATE POLICY lcm_tulis ON public.lc_materials
  FOR ALL TO anon, authenticated
  USING (public.admin_atau_full_access())
  WITH CHECK (public.admin_atau_full_access());

DROP POLICY IF EXISTS lcq_tulis ON public.lc_questions;
CREATE POLICY lcq_tulis ON public.lc_questions
  FOR ALL TO anon, authenticated
  USING (public.admin_atau_full_access())
  WITH CHECK (public.admin_atau_full_access());

DROP POLICY IF EXISTS lcs_tulis ON public.lc_quiz_sessions;
CREATE POLICY lcs_tulis ON public.lc_quiz_sessions
  FOR ALL TO anon, authenticated
  USING (public.admin_atau_full_access())
  WITH CHECK (public.admin_atau_full_access());

DROP POLICY IF EXISTS lcj_milik ON public.lc_answers;
CREATE POLICY lcj_milik ON public.lc_answers
  FOR ALL TO anon, authenticated
  USING (user_id::text = jwt_claim('sub') OR public.admin_atau_full_access())
  WITH CHECK (user_id::text = jwt_claim('sub') OR public.admin_atau_full_access());

DROP POLICY IF EXISTS lca_milik ON public.lc_quiz_attempts;
CREATE POLICY lca_milik ON public.lc_quiz_attempts
  FOR ALL TO anon, authenticated
  USING (user_id::text = jwt_claim('sub') OR public.admin_atau_full_access())
  WITH CHECK (user_id::text = jwt_claim('sub') OR public.admin_atau_full_access());

DROP POLICY IF EXISTS kgs_tulis ON public.kpi_global_settings;
CREATE POLICY kgs_tulis ON public.kpi_global_settings
  FOR ALL TO anon, authenticated
  USING (public.admin_atau_full_access())
  WITH CHECK (public.admin_atau_full_access());

DROP POLICY IF EXISTS kps_tulis ON public.kpi_period_snapshots;
CREATE POLICY kps_tulis ON public.kpi_period_snapshots
  FOR ALL TO anon, authenticated
  USING (public.admin_atau_full_access())
  WITH CHECK (public.admin_atau_full_access());

DROP POLICY IF EXISTS ksm_insert ON public.kpi_snapshot_members;
CREATE POLICY ksm_insert ON public.kpi_snapshot_members
  FOR INSERT TO anon, authenticated
  WITH CHECK (public.admin_atau_full_access());
