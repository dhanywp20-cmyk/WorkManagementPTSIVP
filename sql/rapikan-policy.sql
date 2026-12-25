-- Penghapusan policy ganda; audit_trail hanya dapat ditambah.

DROP POLICY IF EXISTS "Enable all for activity_logs"  ON activity_logs;
DROP POLICY IF EXISTS "allow_insert_activity_logs"    ON activity_logs;
DROP POLICY IF EXISTS "allow_select_activity_logs"    ON activity_logs;
DROP POLICY IF EXISTS "anon_all_activity_logs"        ON activity_logs;

DROP POLICY IF EXISTS "anon_all_app_settings"     ON app_settings;
DROP POLICY IF EXISTS "anon_all_form_reviews"     ON form_reviews;
DROP POLICY IF EXISTS "anon_all_movement_logs"    ON movement_logs;
DROP POLICY IF EXISTS "anon_all_overdue_settings" ON overdue_settings;
DROP POLICY IF EXISTS "anon_all_piket_schedules"  ON piket_schedules;
DROP POLICY IF EXISTS "anon_all_reminders"        ON reminders;

DROP POLICY IF EXISTS "anon_all_team_members" ON team_members;
DROP POLICY IF EXISTS "anon_all_tickets"      ON tickets;
DROP POLICY IF EXISTS "anon_all_users"        ON users;

DROP POLICY IF EXISTS "allow_read_kpi_manual"        ON kpi_manual_values;
DROP POLICY IF EXISTS "anon_all_kpi_manual_values"   ON kpi_manual_values;

DROP POLICY IF EXISTS "Allow delete"              ON lc_materials;
DROP POLICY IF EXISTS "anon_all_lc_materials"     ON lc_materials;
DROP POLICY IF EXISTS "Allow delete"              ON lc_questions;
DROP POLICY IF EXISTS "anon_all_lc_questions"     ON lc_questions;
DROP POLICY IF EXISTS "anon_all_lc_quiz_sessions" ON lc_quiz_sessions;

DROP POLICY IF EXISTS "allow_all_delete"                    ON user_supervisor_mappings;
DROP POLICY IF EXISTS "allow_all_insert"                    ON user_supervisor_mappings;
DROP POLICY IF EXISTS "allow_all_read"                      ON user_supervisor_mappings;
DROP POLICY IF EXISTS "allow_all_update"                    ON user_supervisor_mappings;
DROP POLICY IF EXISTS "usm_delete"                          ON user_supervisor_mappings;
DROP POLICY IF EXISTS "usm_insert"                          ON user_supervisor_mappings;
DROP POLICY IF EXISTS "usm_read"                            ON user_supervisor_mappings;
DROP POLICY IF EXISTS "anon_all_user_supervisor_mappings"   ON user_supervisor_mappings;

ALTER TABLE audit_trail ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "anon_all_audit_trail" ON audit_trail;
DROP POLICY IF EXISTS audit_trail_tambah     ON audit_trail;
DROP POLICY IF EXISTS audit_trail_baca       ON audit_trail;

CREATE POLICY audit_trail_tambah ON audit_trail
  FOR INSERT TO anon, authenticated WITH CHECK (true);

CREATE POLICY audit_trail_baca ON audit_trail
  FOR SELECT TO anon, authenticated USING (true);

SELECT 'Ringkasan' AS bagian,
       'policy tanpa syarat di seluruh skema' AS nama,
       count(*)::text AS nilai
FROM pg_policies
WHERE schemaname = 'public'
  AND COALESCE(qual, 'true') = 'true'
  AND COALESCE(with_check, 'true') = 'true'
UNION ALL
SELECT 'audit_trail', policyname, cmd
FROM pg_policies
WHERE schemaname = 'public' AND tablename = 'audit_trail'
ORDER BY 1, 2;
