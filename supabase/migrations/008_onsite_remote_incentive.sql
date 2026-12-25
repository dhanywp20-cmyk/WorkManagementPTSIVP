-- Request Schedule: mode Onsite / Remote.

ALTER TABLE reminders
  ADD COLUMN IF NOT EXISTS mode_penyelesaian VARCHAR(10),
  ADD COLUMN IF NOT EXISTS installer_name    TEXT,
  ADD COLUMN IF NOT EXISTS installer_daerah  TEXT;

ALTER TABLE incentive_projects
  ADD COLUMN IF NOT EXISTS mode_penyelesaian       VARCHAR(10),
  ADD COLUMN IF NOT EXISTS installer_name          TEXT,
  ADD COLUMN IF NOT EXISTS installer_daerah        TEXT,
  ADD COLUMN IF NOT EXISTS installer_incentive_pct  NUMERIC(5,2) DEFAULT 0,
  ADD COLUMN IF NOT EXISTS installer_incentive_nominal NUMERIC(15,2) DEFAULT 0,
  ADD COLUMN IF NOT EXISTS atasan_name             TEXT;
