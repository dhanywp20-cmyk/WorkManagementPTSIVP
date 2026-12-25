-- RLS untuk progress_actions, kpi_snapshot_members, dan picket_holidays.
-- Pembatalan: ALTER TABLE <nama_tabel> DISABLE ROW LEVEL SECURITY;

ALTER TABLE progress_actions ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS pa_select ON progress_actions;
DROP POLICY IF EXISTS pa_write  ON progress_actions;

CREATE POLICY pa_select ON progress_actions
  FOR SELECT TO anon, authenticated
  USING (
    EXISTS (
      SELECT 1
      FROM progress_issues i
      JOIN progress_projects p ON p.id = i.project_id
      WHERE i.id = progress_actions.issue_id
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

CREATE POLICY pa_write ON progress_actions
  FOR ALL TO anon, authenticated
  USING (is_progress_admin()) WITH CHECK (is_progress_admin());

ALTER TABLE kpi_snapshot_members ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS ksm_insert ON kpi_snapshot_members;

CREATE POLICY ksm_insert ON kpi_snapshot_members
  FOR INSERT TO anon, authenticated WITH CHECK (true);

ALTER TABLE picket_holidays ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS ph_baca  ON picket_holidays;
DROP POLICY IF EXISTS ph_tulis ON picket_holidays;

CREATE POLICY ph_baca ON picket_holidays
  FOR SELECT TO anon, authenticated USING (true);

CREATE POLICY ph_tulis ON picket_holidays
  FOR ALL TO anon, authenticated USING (true) WITH CHECK (true);

SELECT c.relname AS tabel,
       c.relrowsecurity AS rls_aktif,
       COALESCE(string_agg(p.cmd, ', ' ORDER BY p.cmd), '(tidak ada policy)') AS policy
FROM pg_class c
LEFT JOIN pg_policies p
  ON p.schemaname = 'public' AND p.tablename = c.relname
WHERE c.relnamespace = 'public'::regnamespace
  AND c.relname IN ('progress_actions', 'kpi_snapshot_members', 'picket_holidays')
GROUP BY c.relname, c.relrowsecurity
ORDER BY c.relname;
