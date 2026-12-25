-- Project Progress: draft otomatis dari Request Schedule dan data Sales.

ALTER TABLE progress_projects
  ADD COLUMN IF NOT EXISTS sales_name     TEXT NULL,
  ADD COLUMN IF NOT EXISTS sales_division TEXT NULL;

ALTER TABLE progress_locations
  ADD COLUMN IF NOT EXISTS sales_name     TEXT NULL,
  ADD COLUMN IF NOT EXISTS sales_division TEXT NULL;

ALTER TABLE progress_projects
  ADD COLUMN IF NOT EXISTS origin TEXT NOT NULL DEFAULT 'manual';

ALTER TABLE progress_locations
  ADD COLUMN IF NOT EXISTS origin TEXT NOT NULL DEFAULT 'manual';

DO $$ BEGIN
  ALTER TABLE progress_projects
    ADD CONSTRAINT progress_projects_origin_check
    CHECK (origin IN ('manual', 'auto_reminder'));
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
  ALTER TABLE progress_locations
    ADD CONSTRAINT progress_locations_origin_check
    CHECK (origin IN ('manual', 'auto_reminder'));
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

ALTER TABLE progress_locations
  ADD COLUMN IF NOT EXISTS source_reminder_id UUID NULL REFERENCES reminders(id) ON DELETE SET NULL;

ALTER TABLE progress_projects
  ADD COLUMN IF NOT EXISTS source_reminder_id UUID NULL REFERENCES reminders(id) ON DELETE SET NULL;

CREATE UNIQUE INDEX IF NOT EXISTS uq_progress_locations_source_reminder
  ON progress_locations(source_reminder_id)
  WHERE source_reminder_id IS NOT NULL;

CREATE INDEX IF NOT EXISTS idx_progress_locations_origin
  ON progress_locations(origin)
  WHERE origin = 'auto_reminder';

ALTER TABLE reminders
  ADD COLUMN IF NOT EXISTS progress_start_date  DATE NULL,
  ADD COLUMN IF NOT EXISTS progress_target_date DATE NULL;
