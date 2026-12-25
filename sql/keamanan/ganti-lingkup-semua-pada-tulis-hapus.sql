-- Policy tulis dan hapus memakai hak admin, bukan lingkup_semua().

DROP POLICY IF EXISTS division_ivp_mappings_tulis ON public.division_ivp_mappings;
CREATE POLICY division_ivp_mappings_tulis ON public.division_ivp_mappings
  FOR ALL TO anon, authenticated
  USING (public.admin_atau_full_access())
  WITH CHECK (public.admin_atau_full_access());

DROP POLICY IF EXISTS division_supervisor_mappings_tulis ON public.division_supervisor_mappings;
CREATE POLICY division_supervisor_mappings_tulis ON public.division_supervisor_mappings
  FOR ALL TO anon, authenticated
  USING (public.admin_atau_full_access())
  WITH CHECK (public.admin_atau_full_access());

DROP POLICY IF EXISTS user_supervisor_mappings_tulis ON public.user_supervisor_mappings;
CREATE POLICY user_supervisor_mappings_tulis ON public.user_supervisor_mappings
  FOR ALL TO anon, authenticated
  USING (public.admin_atau_full_access())
  WITH CHECK (public.admin_atau_full_access());

DROP POLICY IF EXISTS tm_tulis ON public.team_members;
CREATE POLICY tm_tulis ON public.team_members
  FOR ALL TO anon, authenticated
  USING (public.admin_atau_full_access())
  WITH CHECK (public.admin_atau_full_access());

DROP POLICY IF EXISTS os_tulis ON public.overdue_settings;
CREATE POLICY os_tulis ON public.overdue_settings
  FOR ALL TO anon, authenticated
  USING (public.admin_atau_full_access())
  WITH CHECK (public.admin_atau_full_access());

DROP POLICY IF EXISTS ph_tulis ON public.picket_holidays;
CREATE POLICY ph_tulis ON public.picket_holidays
  FOR ALL TO anon, authenticated
  USING (public.admin_atau_full_access())
  WITH CHECK (public.admin_atau_full_access());

DROP POLICY IF EXISTS users_ubah ON public.users;
CREATE POLICY users_ubah ON public.users
  FOR UPDATE TO anon, authenticated
  USING (id::text = jwt_claim('sub') OR public.admin_atau_full_access())
  WITH CHECK (id::text = jwt_claim('sub') OR public.admin_atau_full_access());

DROP POLICY IF EXISTS nt_own ON public.notifications;
CREATE POLICY nt_own ON public.notifications
  FOR ALL TO anon, authenticated
  USING (user_id = jwt_claim('sub') OR public.admin_atau_full_access())
  WITH CHECK (true);

DROP POLICY IF EXISTS tnf_tambah ON public.tech_note_folders;
CREATE POLICY tnf_tambah ON public.tech_note_folders
  FOR INSERT TO anon, authenticated
  WITH CHECK (public.admin_atau_full_access() OR jwt_claim('user_role') = 'supervisor');

DROP POLICY IF EXISTS ip_tambah ON public.incentive_projects;
CREATE POLICY ip_tambah ON public.incentive_projects
  FOR INSERT TO anon, authenticated
  WITH CHECK (public.akses_insentif_input());

DROP POLICY IF EXISTS pl_insert ON public.progress_locations;
CREATE POLICY pl_insert ON public.progress_locations
  FOR INSERT TO anon, authenticated
  WITH CHECK (
    public.admin_atau_full_access()
    OR sales_name = jwt_full_name()
    OR pic = jwt_full_name()
  );

DROP POLICY IF EXISTS ps_tulis ON public.piket_schedules;

CREATE POLICY ps_tambah ON public.piket_schedules
  FOR INSERT TO anon, authenticated
  WITH CHECK (public.lingkup_semua());

CREATE POLICY ps_ubah ON public.piket_schedules
  FOR UPDATE TO anon, authenticated
  USING (public.lingkup_semua())
  WITH CHECK (public.lingkup_semua());

CREATE POLICY ps_hapus ON public.piket_schedules
  FOR DELETE TO anon, authenticated
  USING (public.admin_atau_full_access());

DROP POLICY IF EXISTS pa_write ON public.progress_actions;

CREATE POLICY pa_insert ON public.progress_actions
  FOR INSERT TO anon, authenticated
  WITH CHECK (
    public.admin_atau_full_access()
    OR EXISTS (SELECT 1 FROM public.progress_issues i
                WHERE i.id = progress_actions.issue_id AND i.pic = jwt_full_name())
  );

CREATE POLICY pa_update ON public.progress_actions
  FOR UPDATE TO anon, authenticated
  USING (
    public.admin_atau_full_access()
    OR EXISTS (SELECT 1 FROM public.progress_issues i
                WHERE i.id = progress_actions.issue_id AND i.pic = jwt_full_name())
  )
  WITH CHECK (
    public.admin_atau_full_access()
    OR EXISTS (SELECT 1 FROM public.progress_issues i
                WHERE i.id = progress_actions.issue_id AND i.pic = jwt_full_name())
  );

CREATE POLICY pa_delete ON public.progress_actions
  FOR DELETE TO anon, authenticated
  USING (public.admin_atau_full_access());

CREATE OR REPLACE FUNCTION public.boleh_atur_kpi()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path TO 'public', 'pg_temp'
AS $$
  SELECT public.admin_atau_full_access()
      OR EXISTS (
           SELECT 1 FROM public.users u
            WHERE u.id::text = jwt_claim('sub')
              AND u.role = 'team'
              AND u.jabatan = 'Supervisor'
              AND u.team_type LIKE 'Team PTS%'
         );
$$;

DROP POLICY IF EXISTS kmv_tulis ON public.kpi_manual_values;

CREATE POLICY kmv_tambah ON public.kpi_manual_values
  FOR INSERT TO anon, authenticated
  WITH CHECK (public.boleh_atur_kpi());

CREATE POLICY kmv_ubah ON public.kpi_manual_values
  FOR UPDATE TO anon, authenticated
  USING (public.boleh_atur_kpi())
  WITH CHECK (public.boleh_atur_kpi());

CREATE POLICY kmv_hapus ON public.kpi_manual_values
  FOR DELETE TO anon, authenticated
  USING (public.admin_atau_full_access());
