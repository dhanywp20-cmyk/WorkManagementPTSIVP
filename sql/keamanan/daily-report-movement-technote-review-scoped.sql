-- Daily Report, Unit Movement, Tech Note, dan Form Review: ubah oleh pemilik baris, hapus oleh Admin / Full Access.

DROP POLICY IF EXISTS dr_ubah ON public.daily_reports;
CREATE POLICY dr_ubah ON public.daily_reports
  FOR UPDATE TO anon, authenticated
  USING (user_id::text = jwt_claim('sub') OR public.admin_atau_full_access())
  WITH CHECK (user_id::text = jwt_claim('sub') OR public.admin_atau_full_access());

DROP POLICY IF EXISTS drte_tulis ON public.daily_report_team_entries;
CREATE POLICY drte_tulis ON public.daily_report_team_entries
  FOR ALL TO anon, authenticated
  USING (entered_by = jwt_claim('username') OR public.admin_atau_full_access())
  WITH CHECK (entered_by = jwt_claim('username') OR public.admin_atau_full_access());

DROP POLICY IF EXISTS ml_ubah ON public.movement_logs;
CREATE POLICY ml_ubah ON public.movement_logs
  FOR UPDATE TO anon, authenticated
  USING (created_by = jwt_claim('username') OR public.admin_atau_full_access())
  WITH CHECK (created_by = jwt_claim('username') OR public.admin_atau_full_access());

DROP POLICY IF EXISTS ml_hapus ON public.movement_logs;
CREATE POLICY ml_hapus ON public.movement_logs
  FOR DELETE TO anon, authenticated
  USING (public.admin_atau_full_access());

DROP POLICY IF EXISTS tn_ubah ON public.tech_notes;
CREATE POLICY tn_ubah ON public.tech_notes
  FOR UPDATE TO anon, authenticated
  USING (
    public.admin_atau_full_access()
    OR jwt_claim('user_role') = 'supervisor'
    OR author_id = jwt_claim('sub')
  )
  WITH CHECK (
    public.admin_atau_full_access()
    OR jwt_claim('user_role') = 'supervisor'
    OR author_id = jwt_claim('sub')
  );

DROP POLICY IF EXISTS tn_hapus ON public.tech_notes;
CREATE POLICY tn_hapus ON public.tech_notes
  FOR DELETE TO anon, authenticated
  USING (public.admin_atau_full_access() OR jwt_claim('user_role') = 'supervisor');

DROP POLICY IF EXISTS tnh_hapus ON public.tech_note_history;
CREATE POLICY tnh_hapus ON public.tech_note_history
  FOR DELETE TO anon, authenticated
  USING (public.admin_atau_full_access() OR jwt_claim('user_role') = 'supervisor');

DROP POLICY IF EXISTS fr_tulis ON public.form_reviews;
CREATE POLICY fr_tulis ON public.form_reviews
  FOR ALL TO anon, authenticated
  USING (
    public.admin_atau_full_access()
    OR guest_username = jwt_claim('username')
    OR assigned_to = jwt_claim('username')
  )
  WITH CHECK (
    public.admin_atau_full_access()
    OR guest_username = jwt_claim('username')
    OR assigned_to = jwt_claim('username')
  );
