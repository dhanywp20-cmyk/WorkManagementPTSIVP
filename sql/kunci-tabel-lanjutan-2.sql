-- Penguncian tabel operasional, bagian 2.
-- Pembatalan: ALTER TABLE <nama_tabel> DISABLE ROW LEVEL SECURITY;

BEGIN;

DO $$
DECLARE kurang text;
BEGIN
  SELECT string_agg(f, ', ') INTO kurang
  FROM unnest(ARRAY['jwt_claim','jwt_user_id','jwt_full_name','lingkup_semua',
                    'boleh_lihat_baris','boleh_lihat_project','buang_policy_lama']) AS f
  WHERE NOT EXISTS (
    SELECT 1 FROM pg_proc p JOIN pg_namespace n ON n.oid = p.pronamespace
    WHERE n.nspname = 'public' AND p.proname = f
  );
  IF kurang IS NOT NULL THEN
    RAISE EXCEPTION 'Fondasi belum lengkap - fungsi belum ada: %.', kurang;
  END IF;
END $$;

DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema='public' AND table_name='service_reminders') THEN
    ALTER TABLE service_reminders ENABLE ROW LEVEL SECURITY;
    PERFORM buang_policy_lama('service_reminders');
  END IF;
END $$;

ALTER TABLE team_members ENABLE ROW LEVEL SECURITY;
SELECT buang_policy_lama('team_members');
CREATE POLICY tm_baca  ON team_members FOR SELECT TO anon, authenticated USING (jwt_claim('sub') <> '');
CREATE POLICY tm_tulis ON team_members FOR ALL TO anon, authenticated
  USING (lingkup_semua()) WITH CHECK (lingkup_semua());

ALTER TABLE kpi_global_settings ENABLE ROW LEVEL SECURITY;
SELECT buang_policy_lama('kpi_global_settings');
CREATE POLICY kgs_baca  ON kpi_global_settings FOR SELECT TO anon, authenticated USING (jwt_claim('sub') <> '');
CREATE POLICY kgs_tulis ON kpi_global_settings FOR ALL TO anon, authenticated
  USING (lingkup_semua()) WITH CHECK (lingkup_semua());

ALTER TABLE kpi_manual_values ENABLE ROW LEVEL SECURITY;
SELECT buang_policy_lama('kpi_manual_values');
CREATE POLICY kmv_baca  ON kpi_manual_values FOR SELECT TO anon, authenticated USING (jwt_claim('sub') <> '');
CREATE POLICY kmv_tulis ON kpi_manual_values FOR ALL TO anon, authenticated
  USING (lingkup_semua()) WITH CHECK (lingkup_semua());

ALTER TABLE kpi_period_snapshots ENABLE ROW LEVEL SECURITY;
SELECT buang_policy_lama('kpi_period_snapshots');
CREATE POLICY kps_baca  ON kpi_period_snapshots FOR SELECT TO anon, authenticated USING (jwt_claim('sub') <> '');
CREATE POLICY kps_tulis ON kpi_period_snapshots FOR ALL TO anon, authenticated
  USING (lingkup_semua()) WITH CHECK (lingkup_semua());

ALTER TABLE lc_questions ENABLE ROW LEVEL SECURITY;
SELECT buang_policy_lama('lc_questions');
CREATE POLICY lcq_baca  ON lc_questions FOR SELECT TO anon, authenticated USING (jwt_claim('sub') <> '');
CREATE POLICY lcq_tulis ON lc_questions FOR ALL TO anon, authenticated
  USING (lingkup_semua()) WITH CHECK (lingkup_semua());

ALTER TABLE lc_materials ENABLE ROW LEVEL SECURITY;
SELECT buang_policy_lama('lc_materials');
CREATE POLICY lcm_baca  ON lc_materials FOR SELECT TO anon, authenticated USING (jwt_claim('sub') <> '');
CREATE POLICY lcm_tulis ON lc_materials FOR ALL TO anon, authenticated
  USING (lingkup_semua()) WITH CHECK (lingkup_semua());

ALTER TABLE lc_quiz_sessions ENABLE ROW LEVEL SECURITY;
SELECT buang_policy_lama('lc_quiz_sessions');
CREATE POLICY lcs_baca  ON lc_quiz_sessions FOR SELECT TO anon, authenticated USING (jwt_claim('sub') <> '');
CREATE POLICY lcs_tulis ON lc_quiz_sessions FOR ALL TO anon, authenticated
  USING (lingkup_semua()) WITH CHECK (lingkup_semua());

ALTER TABLE lc_quiz_attempts ENABLE ROW LEVEL SECURITY;
SELECT buang_policy_lama('lc_quiz_attempts');
CREATE POLICY lca_milik ON lc_quiz_attempts FOR ALL TO anon, authenticated
  USING      (user_id::text = jwt_claim('sub') OR lingkup_semua())
  WITH CHECK (user_id::text = jwt_claim('sub') OR lingkup_semua());

ALTER TABLE lc_answers ENABLE ROW LEVEL SECURITY;
SELECT buang_policy_lama('lc_answers');
CREATE POLICY lcj_milik ON lc_answers FOR ALL TO anon, authenticated
  USING      (user_id::text = jwt_claim('sub') OR lingkup_semua())
  WITH CHECK (user_id::text = jwt_claim('sub') OR lingkup_semua());

ALTER TABLE lc_answer_records ENABLE ROW LEVEL SECURITY;
SELECT buang_policy_lama('lc_answer_records');
CREATE POLICY lcr_hapus ON lc_answer_records FOR DELETE TO anon, authenticated
  USING (lingkup_semua());

ALTER TABLE tech_notes ENABLE ROW LEVEL SECURITY;
SELECT buang_policy_lama('tech_notes');

CREATE POLICY tn_baca ON tech_notes FOR SELECT TO anon, authenticated
  USING (
    jwt_claim('sub') <> '' AND (
      lingkup_semua()
      OR jwt_claim('user_role') = 'supervisor'
      OR status = 'approved'
      OR author_id::text = jwt_claim('sub')
    )
  );

CREATE POLICY tn_buat ON tech_notes FOR INSERT TO anon, authenticated
  WITH CHECK (jwt_claim('sub') <> '');

CREATE POLICY tn_ubah ON tech_notes FOR UPDATE TO anon, authenticated
  USING      (lingkup_semua() OR jwt_claim('user_role') = 'supervisor')
  WITH CHECK (lingkup_semua() OR jwt_claim('user_role') = 'supervisor');
CREATE POLICY tn_hapus ON tech_notes FOR DELETE TO anon, authenticated
  USING (lingkup_semua() OR jwt_claim('user_role') = 'supervisor');

ALTER TABLE tech_note_folders ENABLE ROW LEVEL SECURITY;
SELECT buang_policy_lama('tech_note_folders');
CREATE POLICY tnf_baca  ON tech_note_folders FOR SELECT TO anon, authenticated USING (jwt_claim('sub') <> '');
CREATE POLICY tnf_tambah ON tech_note_folders FOR INSERT TO anon, authenticated
  WITH CHECK (lingkup_semua());

ALTER TABLE tech_note_history ENABLE ROW LEVEL SECURITY;
SELECT buang_policy_lama('tech_note_history');
CREATE POLICY tnh_baca   ON tech_note_history FOR SELECT TO anon, authenticated USING (jwt_claim('sub') <> '');
CREATE POLICY tnh_tambah ON tech_note_history FOR INSERT TO anon, authenticated WITH CHECK (jwt_claim('sub') <> '');
CREATE POLICY tnh_hapus  ON tech_note_history FOR DELETE TO anon, authenticated
  USING (lingkup_semua() OR jwt_claim('user_role') = 'supervisor');

ALTER TABLE incentive_projects ENABLE ROW LEVEL SECURITY;
SELECT buang_policy_lama('incentive_projects');
CREATE POLICY ip_tambah ON incentive_projects FOR INSERT TO anon, authenticated
  WITH CHECK (lingkup_semua());

ALTER TABLE piket_schedules ENABLE ROW LEVEL SECURITY;
SELECT buang_policy_lama('piket_schedules');
CREATE POLICY ps_baca  ON piket_schedules FOR SELECT TO anon, authenticated USING (jwt_claim('sub') <> '');
CREATE POLICY ps_tulis ON piket_schedules FOR ALL TO anon, authenticated
  USING (lingkup_semua()) WITH CHECK (lingkup_semua());

ALTER TABLE piket_tamu_detail ENABLE ROW LEVEL SECURITY;
SELECT buang_policy_lama('piket_tamu_detail');
CREATE POLICY ptd_baca ON piket_tamu_detail FOR SELECT TO anon, authenticated
  USING (jwt_claim('sub') <> ''
         AND (boleh_lihat_project(nama_sales, sales_division) OR lingkup_semua()));
CREATE POLICY ptd_tulis ON piket_tamu_detail FOR ALL TO anon, authenticated
  USING      (jwt_claim('sub') <> ''
              AND (boleh_lihat_project(nama_sales, sales_division) OR lingkup_semua()))
  WITH CHECK (jwt_claim('sub') <> ''
              AND (boleh_lihat_project(nama_sales, sales_division) OR lingkup_semua()));

ALTER TABLE daily_report_team_entries ENABLE ROW LEVEL SECURITY;
SELECT buang_policy_lama('daily_report_team_entries');
CREATE POLICY drte_baca  ON daily_report_team_entries FOR SELECT TO anon, authenticated USING (jwt_claim('sub') <> '');
CREATE POLICY drte_tulis ON daily_report_team_entries FOR ALL TO anon, authenticated
  USING      (entered_by = jwt_claim('username') OR lingkup_semua())
  WITH CHECK (entered_by = jwt_claim('username') OR lingkup_semua());

ALTER TABLE overdue_settings ENABLE ROW LEVEL SECURITY;
SELECT buang_policy_lama('overdue_settings');
CREATE POLICY os_baca  ON overdue_settings FOR SELECT TO anon, authenticated USING (jwt_claim('sub') <> '');
CREATE POLICY os_tulis ON overdue_settings FOR ALL TO anon, authenticated
  USING (lingkup_semua()) WITH CHECK (lingkup_semua());

CREATE OR REPLACE FUNCTION boleh_lihat_request(req_id uuid)
RETURNS boolean
LANGUAGE sql STABLE AS $$
  SELECT EXISTS (
    SELECT 1 FROM project_requests pr
    WHERE pr.id = req_id
      AND (
        boleh_lihat_baris(pr.sales_user_id, pr.sales_name, pr.sales_division, NULL)
        OR pr.requester_id      = jwt_claim('sub')
        OR pr.assign_user_id    = jwt_user_id()
        OR pr.assign_name       = jwt_full_name()
        OR pr.internal_sales_id = jwt_user_id()
      )
  );
$$;
GRANT EXECUTE ON FUNCTION boleh_lihat_request(uuid) TO anon, authenticated;

ALTER TABLE project_messages ENABLE ROW LEVEL SECURITY;
SELECT buang_policy_lama('project_messages');
CREATE POLICY pm_baca  ON project_messages FOR SELECT TO anon, authenticated
  USING (boleh_lihat_request(request_id));
CREATE POLICY pm_tulis ON project_messages FOR INSERT TO anon, authenticated
  WITH CHECK (boleh_lihat_request(request_id) AND sender_id::text = jwt_claim('sub'));
CREATE POLICY pm_hapus ON project_messages FOR DELETE TO anon, authenticated
  USING (jwt_claim('user_role') IN ('admin','superadmin'));

ALTER TABLE project_attachments ENABLE ROW LEVEL SECURITY;
SELECT buang_policy_lama('project_attachments');
CREATE POLICY pa2_baca  ON project_attachments FOR SELECT TO anon, authenticated
  USING (boleh_lihat_request(request_id));
CREATE POLICY pa2_tulis ON project_attachments FOR INSERT TO anon, authenticated
  WITH CHECK (boleh_lihat_request(request_id));
CREATE POLICY pa2_hapus ON project_attachments FOR DELETE TO anon, authenticated
  USING (jwt_claim('user_role') IN ('admin','superadmin'));

SELECT c.relname AS tabel, c.relrowsecurity AS rls_aktif,
       COALESCE(string_agg(DISTINCT p.cmd, ', ' ORDER BY p.cmd), '(tidak ada policy)') AS perintah_tersaring
FROM pg_class c
LEFT JOIN pg_policies p ON p.schemaname = 'public' AND p.tablename = c.relname
WHERE c.relnamespace = 'public'::regnamespace
  AND c.relname IN (
    'service_reminders','team_members',
    'kpi_global_settings','kpi_manual_values','kpi_period_snapshots',
    'lc_questions','lc_materials','lc_quiz_sessions',
    'lc_quiz_attempts','lc_answers','lc_answer_records',
    'tech_notes','tech_note_folders','tech_note_history',
    'incentive_projects','piket_schedules','piket_tamu_detail',
    'daily_report_team_entries','overdue_settings',
    'project_messages','project_attachments'
  )
GROUP BY c.relname, c.relrowsecurity
ORDER BY c.relname;

COMMIT;
