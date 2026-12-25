-- Project Progress: bobot komponen, kategori sistem, dan daftar issue.

ALTER TABLE progress_components
  ADD COLUMN IF NOT EXISTS weight   NUMERIC NOT NULL DEFAULT 1,
  ADD COLUMN IF NOT EXISTS category TEXT NULL;

DO $$ BEGIN
  ALTER TABLE progress_components
    ADD CONSTRAINT progress_components_weight_positive_check CHECK (weight > 0);
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

ALTER TABLE progress_issues
  ADD COLUMN IF NOT EXISTS pic          TEXT NULL,
  ADD COLUMN IF NOT EXISTS status       TEXT NOT NULL DEFAULT 'open',
  ADD COLUMN IF NOT EXISTS due_date     DATE NULL,
  ADD COLUMN IF NOT EXISTS root_cause   TEXT NULL,
  ADD COLUMN IF NOT EXISTS action_plan  TEXT NULL,
  ADD COLUMN IF NOT EXISTS resolution   TEXT NULL,
  ADD COLUMN IF NOT EXISTS resolved_at  TIMESTAMPTZ NULL,
  ADD COLUMN IF NOT EXISTS location_id  UUID NULL REFERENCES progress_locations(id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS component_id UUID NULL REFERENCES progress_components(id) ON DELETE SET NULL;

DO $$ BEGIN
  ALTER TABLE progress_issues
    ADD CONSTRAINT progress_issues_status_check
    CHECK (status IN ('open', 'in_progress', 'waiting_vendor', 'waiting_client', 'resolved', 'closed'));
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

ALTER TABLE progress_issues DROP CONSTRAINT IF EXISTS progress_issues_severity_check;
ALTER TABLE progress_issues
  ADD CONSTRAINT progress_issues_severity_check
  CHECK (severity IN ('kritis', 'tinggi', 'sedang', 'rendah'));

CREATE INDEX IF NOT EXISTS idx_progress_issues_status   ON progress_issues(status);
CREATE INDEX IF NOT EXISTS idx_progress_issues_due       ON progress_issues(due_date) WHERE due_date IS NOT NULL;
CREATE INDEX IF NOT EXISTS idx_progress_issues_location  ON progress_issues(location_id) WHERE location_id IS NOT NULL;
CREATE INDEX IF NOT EXISTS idx_progress_issues_component ON progress_issues(component_id) WHERE component_id IS NOT NULL;

CREATE TABLE IF NOT EXISTS progress_actions (
  id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  issue_id     UUID NOT NULL REFERENCES progress_issues(id) ON DELETE CASCADE,
  description  TEXT NOT NULL,
  pic          TEXT NULL,
  target_date  DATE NULL,
  status       TEXT NOT NULL DEFAULT 'open',
  notes        TEXT NULL,
  created_by   TEXT NULL,
  created_at   TIMESTAMPTZ NOT NULL DEFAULT now(),
  completed_at TIMESTAMPTZ NULL
);

DO $$ BEGIN
  ALTER TABLE progress_actions
    ADD CONSTRAINT progress_actions_status_check
    CHECK (status IN ('open', 'in_progress', 'done'));
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

CREATE INDEX IF NOT EXISTS idx_progress_actions_issue ON progress_actions(issue_id);
CREATE INDEX IF NOT EXISTS idx_progress_actions_target ON progress_actions(target_date) WHERE target_date IS NOT NULL;
