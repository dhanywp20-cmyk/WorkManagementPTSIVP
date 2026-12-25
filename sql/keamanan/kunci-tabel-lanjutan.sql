-- Penguncian tabel operasional, bagian 1.
-- Pembatalan: ALTER TABLE <nama_tabel> DISABLE ROW LEVEL SECURITY;

BEGIN;

DO $$
DECLARE kurang text;
BEGIN
  SELECT string_agg(f, ', ') INTO kurang
  FROM unnest(ARRAY['jwt_claim','lingkup_semua','buang_policy_lama']) AS f
  WHERE NOT EXISTS (
    SELECT 1 FROM pg_proc p JOIN pg_namespace n ON n.oid = p.pronamespace
    WHERE n.nspname = 'public' AND p.proname = f
  );
  IF kurang IS NOT NULL THEN
    RAISE EXCEPTION 'Fondasi belum lengkap - fungsi belum ada: %. Jalankan sql/keamanan/rls-project-progress.sql, sql/keamanan/rls-lingkup-project.sql, dan sql/keamanan/rls-nyalakan.sql lebih dulu.', kurang;
  END IF;
END $$;

DO $$
DECLARE tbl text;
BEGIN
  FOREACH tbl IN ARRAY ARRAY['incentive_disbursements','incentive_settings','ticket_support_assignment'] LOOP
    IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema='public' AND table_name=tbl) THEN
      EXECUTE format('ALTER TABLE %I ENABLE ROW LEVEL SECURITY', tbl);
      PERFORM buang_policy_lama(tbl);
      RAISE NOTICE '%: RLS menyala, nol policy - tertutup total.', tbl;
    ELSE
      RAISE NOTICE '%: tabel tidak ada, dilewati.', tbl;
    END IF;
  END LOOP;
END $$;

ALTER TABLE activity_logs ENABLE ROW LEVEL SECURITY;
SELECT buang_policy_lama('activity_logs');

CREATE POLICY al_tambah ON activity_logs
  FOR INSERT TO anon, authenticated WITH CHECK (true);

CREATE POLICY al_baca ON activity_logs
  FOR SELECT TO anon, authenticated USING (true);

ALTER TABLE incentive_scheme_settings ENABLE ROW LEVEL SECURITY;
SELECT buang_policy_lama('incentive_scheme_settings');

CREATE POLICY iss_baca ON incentive_scheme_settings
  FOR SELECT TO anon, authenticated USING (true);

CREATE POLICY iss_tulis ON incentive_scheme_settings
  FOR ALL TO anon, authenticated
  USING (lingkup_semua()) WITH CHECK (lingkup_semua());

DO $$
DECLARE tbl text;
BEGIN
  FOREACH tbl IN ARRAY ARRAY['division_ivp_mappings','division_supervisor_mappings',
                              'user_supervisor_mappings','guest_mappings'] LOOP
    IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema='public' AND table_name=tbl) THEN
      EXECUTE format('ALTER TABLE %I ENABLE ROW LEVEL SECURITY', tbl);
      PERFORM buang_policy_lama(tbl);
      EXECUTE format(
        'CREATE POLICY %I ON %I FOR SELECT TO anon, authenticated USING (jwt_claim(''sub'') <> '''')',
        tbl || '_baca', tbl);
      EXECUTE format(
        'CREATE POLICY %I ON %I FOR ALL TO anon, authenticated USING (lingkup_semua()) WITH CHECK (lingkup_semua())',
        tbl || '_tulis', tbl);
    END IF;
  END LOOP;
END $$;

CREATE OR REPLACE FUNCTION boleh_lihat_project(
  nama_sales text, divisi text, dibuat_oleh text DEFAULT NULL
)
RETURNS boolean
LANGUAGE sql STABLE AS $$
  SELECT jwt_claim('sub') <> '' AND (
    lingkup_semua()
    OR nama_sales   = jwt_full_name()
    OR dibuat_oleh  = jwt_claim('username')
    OR (divisi IS NOT NULL AND divisi = ANY (lingkup_divisi()))
  );
$$;

CREATE OR REPLACE FUNCTION boleh_lihat_baris(
  sales_uuid uuid, nama_sales text, divisi text, dibuat_oleh text
)
RETURNS boolean
LANGUAGE sql STABLE AS $$
  SELECT jwt_claim('sub') <> '' AND (
    lingkup_semua()
    OR (sales_uuid IS NOT NULL AND sales_uuid = jwt_user_id())
    OR nama_sales  = jwt_full_name()
    OR dibuat_oleh = jwt_claim('username')
    OR (divisi IS NOT NULL AND divisi = ANY (lingkup_divisi()))
  );
$$;

GRANT EXECUTE ON FUNCTION boleh_lihat_project(text, text, text) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION boleh_lihat_baris(uuid, text, text, text) TO anon, authenticated;

CREATE OR REPLACE FUNCTION boleh_hapus_reminder()
RETURNS boolean
LANGUAGE sql STABLE AS $$
  SELECT
    jwt_claim('user_role') IN ('admin', 'superadmin')
    OR jwt_claim('access_level') = 'full'
    OR EXISTS (

      SELECT 1 FROM app_settings s
      WHERE s.key = 'manager_user_id' AND s.value #>> '{}' = jwt_claim('sub')
    );
$$;

GRANT EXECUTE ON FUNCTION boleh_hapus_reminder() TO anon, authenticated;

ALTER TABLE tickets          ENABLE ROW LEVEL SECURITY;
ALTER TABLE reminders        ENABLE ROW LEVEL SECURITY;
ALTER TABLE project_requests ENABLE ROW LEVEL SECURITY;

SELECT buang_policy_lama('tickets');
CREATE POLICY tk_select ON tickets FOR SELECT TO anon, authenticated
  USING (boleh_lihat_baris(sales_user_id, sales_name, sales_division, created_by)
         OR assign_user_id = jwt_user_id() OR assign_name = jwt_full_name());
CREATE POLICY tk_insert ON tickets FOR INSERT TO anon, authenticated WITH CHECK (true);
CREATE POLICY tk_update ON tickets FOR UPDATE TO anon, authenticated USING (true) WITH CHECK (true);
CREATE POLICY tk_delete ON tickets FOR DELETE TO anon, authenticated
  USING (jwt_claim('user_role') IN ('admin','superadmin'));

SELECT buang_policy_lama('project_requests');
CREATE POLICY pr_select ON project_requests FOR SELECT TO anon, authenticated
  USING (boleh_lihat_baris(sales_user_id, sales_name, sales_division, NULL)
         OR requester_id = jwt_claim('sub') OR assign_user_id = jwt_user_id()
         OR assign_name = jwt_full_name() OR internal_sales_id = jwt_user_id());
CREATE POLICY pr_insert ON project_requests FOR INSERT TO anon, authenticated WITH CHECK (true);
CREATE POLICY pr_update ON project_requests FOR UPDATE TO anon, authenticated USING (true) WITH CHECK (true);
CREATE POLICY pr_delete ON project_requests FOR DELETE TO anon, authenticated
  USING (jwt_claim('user_role') IN ('admin','superadmin'));

SELECT buang_policy_lama('reminders');
CREATE POLICY rm_select ON reminders FOR SELECT TO anon, authenticated
  USING (boleh_lihat_baris(sales_user_id, sales_name, sales_division, created_by)
         OR assign_user_id = jwt_user_id() OR assigned_to = jwt_claim('username')
         OR internal_sales_id = jwt_user_id() OR internal_sales_id_2 = jwt_user_id());
CREATE POLICY rm_insert ON reminders FOR INSERT TO anon, authenticated WITH CHECK (true);
CREATE POLICY rm_update ON reminders FOR UPDATE TO anon, authenticated USING (true) WITH CHECK (true);
CREATE POLICY rm_delete ON reminders FOR DELETE TO anon, authenticated
  USING (boleh_hapus_reminder());

SELECT c.relname AS tabel, c.relrowsecurity AS rls_aktif,
       COALESCE(string_agg(DISTINCT p.cmd, ', ' ORDER BY p.cmd), '(tidak ada policy)') AS perintah_tersaring
FROM pg_class c
LEFT JOIN pg_policies p ON p.schemaname = 'public' AND p.tablename = c.relname
WHERE c.relnamespace = 'public'::regnamespace
  AND c.relname IN (
    'incentive_disbursements','incentive_settings','ticket_support_assignment',
    'activity_logs','incentive_scheme_settings',
    'division_ivp_mappings','division_supervisor_mappings',
    'user_supervisor_mappings','guest_mappings',
    'tickets','reminders','project_requests'
  )
GROUP BY c.relname, c.relrowsecurity
ORDER BY c.relname;

COMMIT;
