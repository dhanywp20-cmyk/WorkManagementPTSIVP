-- activity_logs hanya dapat ditambah.

ALTER TABLE activity_logs ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "allow_insert_activity_logs" ON activity_logs;
DROP POLICY IF EXISTS "allow_select_activity_logs" ON activity_logs;
DROP POLICY IF EXISTS "deny_update_activity_logs" ON activity_logs;
DROP POLICY IF EXISTS "deny_delete_activity_logs" ON activity_logs;

CREATE POLICY "allow_insert_activity_logs"
  ON activity_logs FOR INSERT
  TO anon
  WITH CHECK (true);

CREATE POLICY "allow_select_activity_logs"
  ON activity_logs FOR SELECT
  TO anon
  USING (true);
