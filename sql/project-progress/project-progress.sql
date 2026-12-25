-- Project Progress: progres instalasi per proyek dan per lokasi.

CREATE TABLE IF NOT EXISTS progress_projects (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name          TEXT NOT NULL,
  client        TEXT,
  description   TEXT,
  status        TEXT NOT NULL DEFAULT 'in_progress',
  share_token   TEXT UNIQUE,
  share_enabled BOOLEAN NOT NULL DEFAULT false,
  created_by    TEXT,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at    TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS progress_locations (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id  UUID NOT NULL REFERENCES progress_projects(id) ON DELETE CASCADE,
  name        TEXT NOT NULL,
  pic         TEXT,
  status      TEXT NOT NULL DEFAULT 'in_progress',
  progress    INTEGER NOT NULL DEFAULT 0 CHECK (progress BETWEEN 0 AND 100),
  note        TEXT,
  note_flag   BOOLEAN NOT NULL DEFAULT false,
  sort_order  INTEGER NOT NULL DEFAULT 0,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS progress_components (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  location_id UUID NOT NULL REFERENCES progress_locations(id) ON DELETE CASCADE,
  label       TEXT NOT NULL,
  state       TEXT NOT NULL DEFAULT 'done',
  sort_order  INTEGER NOT NULL DEFAULT 0,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS progress_issues (
  id             UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id     UUID NOT NULL REFERENCES progress_projects(id) ON DELETE CASCADE,
  location_label TEXT,
  issue          TEXT NOT NULL,
  severity       TEXT NOT NULL DEFAULT 'sedang',
  note           TEXT,
  sort_order     INTEGER NOT NULL DEFAULT 0,
  created_at     TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_progress_locations_project  ON progress_locations(project_id);
CREATE INDEX IF NOT EXISTS idx_progress_components_loc     ON progress_components(location_id);
CREATE INDEX IF NOT EXISTS idx_progress_issues_project     ON progress_issues(project_id);
CREATE INDEX IF NOT EXISTS idx_progress_projects_token     ON progress_projects(share_token) WHERE share_token IS NOT NULL;

CREATE OR REPLACE FUNCTION touch_progress_projects() RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_touch_progress_projects ON progress_projects;
CREATE TRIGGER trg_touch_progress_projects
  BEFORE UPDATE ON progress_projects
  FOR EACH ROW EXECUTE FUNCTION touch_progress_projects();
