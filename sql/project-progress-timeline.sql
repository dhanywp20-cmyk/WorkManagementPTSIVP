-- Project Progress: tanggal mulai dan target selesai.

ALTER TABLE progress_projects
  ADD COLUMN IF NOT EXISTS start_date  DATE NULL,
  ADD COLUMN IF NOT EXISTS target_date DATE NULL;

ALTER TABLE progress_locations
  ADD COLUMN IF NOT EXISTS start_date  DATE NULL,
  ADD COLUMN IF NOT EXISTS target_date DATE NULL;

DO $$ BEGIN
  ALTER TABLE progress_projects
    ADD CONSTRAINT progress_projects_date_order_check
    CHECK (start_date IS NULL OR target_date IS NULL OR target_date >= start_date);
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
  ALTER TABLE progress_locations
    ADD CONSTRAINT progress_locations_date_order_check
    CHECK (start_date IS NULL OR target_date IS NULL OR target_date >= start_date);
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

CREATE INDEX IF NOT EXISTS idx_progress_projects_target
  ON progress_projects(target_date)
  WHERE target_date IS NOT NULL;

CREATE INDEX IF NOT EXISTS idx_progress_locations_target
  ON progress_locations(target_date)
  WHERE target_date IS NOT NULL;
