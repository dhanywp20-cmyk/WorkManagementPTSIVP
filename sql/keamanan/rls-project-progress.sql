-- RLS Project Progress berbasis klaim JWT.
-- Syarat, berurutan:
--   1. SUPABASE_JWT_SECRET (Legacy JWT Secret) terpasang di environment aplikasi dan aplikasi sudah di-deploy ulang.
--   2. Function debug_jwt_claims() di bawah dibuat lebih dahulu.
--   3. /api/auth/db-token-check menjawab siap: true setelah login ulang.
-- Tanpa syarat tersebut Project Progress tampil kosong bagi semua pengguna.
-- Pembatalan: ALTER TABLE progress_projects, progress_locations, progress_components, progress_issues DISABLE ROW LEVEL SECURITY.

CREATE OR REPLACE FUNCTION debug_jwt_claims()
RETURNS TABLE (username text, full_name text, user_role text)
LANGUAGE sql STABLE AS $$
  SELECT
    COALESCE(current_setting('request.jwt.claims', true)::json ->> 'username',  ''),
    COALESCE(current_setting('request.jwt.claims', true)::json ->> 'full_name', ''),
    COALESCE(current_setting('request.jwt.claims', true)::json ->> 'user_role', '');
$$;

GRANT EXECUTE ON FUNCTION debug_jwt_claims() TO anon, authenticated;

CREATE OR REPLACE FUNCTION jwt_claim(nama text)
RETURNS text
LANGUAGE sql STABLE AS $$
  SELECT COALESCE(current_setting('request.jwt.claims', true)::json ->> nama, '');
$$;

CREATE OR REPLACE FUNCTION is_progress_admin()
RETURNS boolean
LANGUAGE sql STABLE AS $$
  SELECT jwt_claim('user_role') IN ('admin', 'superadmin', 'team');
$$;

CREATE OR REPLACE FUNCTION jwt_full_name()
RETURNS text
LANGUAGE sql STABLE AS $$
  SELECT jwt_claim('full_name');
$$;

GRANT EXECUTE ON FUNCTION jwt_claim(text), is_progress_admin(), jwt_full_name()
  TO anon, authenticated;

ALTER TABLE progress_projects   ENABLE ROW LEVEL SECURITY;
ALTER TABLE progress_locations  ENABLE ROW LEVEL SECURITY;
ALTER TABLE progress_components ENABLE ROW LEVEL SECURITY;
ALTER TABLE progress_issues     ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS pp_select   ON progress_projects;
DROP POLICY IF EXISTS pp_write    ON progress_projects;
DROP POLICY IF EXISTS pl_select   ON progress_locations;
DROP POLICY IF EXISTS pl_write    ON progress_locations;
DROP POLICY IF EXISTS pl_insert   ON progress_locations;
DROP POLICY IF EXISTS pl_update   ON progress_locations;
DROP POLICY IF EXISTS pl_delete   ON progress_locations;
DROP POLICY IF EXISTS pc_select   ON progress_components;
DROP POLICY IF EXISTS pc_write    ON progress_components;
DROP POLICY IF EXISTS pi_select   ON progress_issues;
DROP POLICY IF EXISTS pi_write    ON progress_issues;

CREATE POLICY pp_select ON progress_projects
  FOR SELECT TO anon, authenticated
  USING (
    is_progress_admin()
    OR sales_name = jwt_full_name()
    OR EXISTS (
      SELECT 1 FROM progress_locations l
      WHERE l.project_id = progress_projects.id
        AND l.sales_name = jwt_full_name()
    )
  );

CREATE POLICY pp_write ON progress_projects
  FOR ALL TO anon, authenticated
  USING (is_progress_admin()) WITH CHECK (is_progress_admin());

CREATE POLICY pl_select ON progress_locations
  FOR SELECT TO anon, authenticated
  USING (
    is_progress_admin()
    OR sales_name = jwt_full_name()
    OR pic        = jwt_full_name()
  );

CREATE POLICY pl_insert ON progress_locations
  FOR INSERT TO anon, authenticated
  WITH CHECK (is_progress_admin());

CREATE POLICY pl_delete ON progress_locations
  FOR DELETE TO anon, authenticated
  USING (is_progress_admin());

CREATE POLICY pl_update ON progress_locations
  FOR UPDATE TO anon, authenticated
  USING (
    is_progress_admin()
    OR sales_name = jwt_full_name()
    OR pic        = jwt_full_name()
  )
  WITH CHECK (
    is_progress_admin()
    OR sales_name = jwt_full_name()
    OR pic        = jwt_full_name()
  );

CREATE POLICY pc_select ON progress_components
  FOR SELECT TO anon, authenticated
  USING (
    EXISTS (
      SELECT 1 FROM progress_locations l
      WHERE l.id = progress_components.location_id
        AND (is_progress_admin() OR l.sales_name = jwt_full_name() OR l.pic = jwt_full_name())
    )
  );

CREATE POLICY pc_write ON progress_components
  FOR ALL TO anon, authenticated
  USING (
    EXISTS (
      SELECT 1 FROM progress_locations l
      WHERE l.id = progress_components.location_id
        AND (is_progress_admin() OR l.sales_name = jwt_full_name() OR l.pic = jwt_full_name())
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM progress_locations l
      WHERE l.id = progress_components.location_id
        AND (is_progress_admin() OR l.sales_name = jwt_full_name() OR l.pic = jwt_full_name())
    )
  );

CREATE POLICY pi_select ON progress_issues
  FOR SELECT TO anon, authenticated
  USING (
    EXISTS (
      SELECT 1 FROM progress_projects p
      WHERE p.id = progress_issues.project_id
        AND (
          is_progress_admin()
          OR p.sales_name = jwt_full_name()
          OR EXISTS (
            SELECT 1 FROM progress_locations l
            WHERE l.project_id = p.id AND l.sales_name = jwt_full_name()
          )
        )
    )
  );

CREATE POLICY pi_write ON progress_issues
  FOR ALL TO anon, authenticated
  USING (is_progress_admin()) WITH CHECK (is_progress_admin());
