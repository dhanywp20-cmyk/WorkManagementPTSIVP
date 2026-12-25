-- Routing: tabel pemetaan Sales External, Sales Internal, dan Supervisor.

ALTER TABLE reminders ADD COLUMN IF NOT EXISTS product_type TEXT;

DROP TABLE IF EXISTS product_supervisor_map;

CREATE TABLE IF NOT EXISTS product_team_map (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  product_type  TEXT NOT NULL UNIQUE,
  team_types    TEXT[] NOT NULL DEFAULT '{}',
  created_at    TIMESTAMPTZ DEFAULT now()
);

ALTER TABLE product_team_map ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Allow all for anon" ON product_team_map;
CREATE POLICY "Allow all for anon" ON product_team_map FOR ALL USING (true) WITH CHECK (true);

ALTER TABLE users ADD COLUMN IF NOT EXISTS is_internal_sales BOOLEAN NOT NULL DEFAULT FALSE;
