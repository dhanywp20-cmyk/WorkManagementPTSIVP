-- Notifikasi, audit trail, dan Unit Movement.

DROP TABLE IF EXISTS notifications CASCADE;

CREATE TABLE notifications (
  id           UUID        DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id      TEXT        NOT NULL,
  type         VARCHAR(50) NOT NULL DEFAULT 'system',
  title        TEXT        NOT NULL,
  body         TEXT,
  action_url   VARCHAR(255),
  ref_id       TEXT,
  created_by   TEXT,
  is_read      BOOLEAN     DEFAULT FALSE,
  created_at   TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_notifications_user_id ON notifications(user_id);
CREATE INDEX idx_notifications_unread  ON notifications(user_id, is_read) WHERE is_read = FALSE;
CREATE INDEX idx_notifications_created ON notifications(created_at DESC);

CREATE TABLE IF NOT EXISTS audit_trail (
  id           UUID        DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id      TEXT,
  user_name    TEXT,
  action       VARCHAR(50) NOT NULL,
  module       VARCHAR(100) NOT NULL,
  target_id    TEXT,
  target_name  TEXT,
  old_value    TEXT,
  new_value    TEXT,
  notes        TEXT,
  ip_address   VARCHAR(50),
  created_at   TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_audit_trail_user_id ON audit_trail(user_id);
CREATE INDEX IF NOT EXISTS idx_audit_trail_module  ON audit_trail(module);
CREATE INDEX IF NOT EXISTS idx_audit_trail_created ON audit_trail(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_audit_trail_action  ON audit_trail(action);

ALTER TABLE movement_logs
  ADD COLUMN IF NOT EXISTS kondisi_barang        VARCHAR(50),
  ADD COLUMN IF NOT EXISTS expected_return_date  DATE,
  ADD COLUMN IF NOT EXISTS return_confirmed      BOOLEAN DEFAULT FALSE,
  ADD COLUMN IF NOT EXISTS checkout_reference_id UUID;

ALTER TABLE tickets
  ADD COLUMN IF NOT EXISTS is_deleted  BOOLEAN DEFAULT FALSE,
  ADD COLUMN IF NOT EXISTS deleted_by  TEXT,
  ADD COLUMN IF NOT EXISTS deleted_at  TIMESTAMPTZ;

ALTER TABLE reminders
  ADD COLUMN IF NOT EXISTS is_deleted  BOOLEAN DEFAULT FALSE,
  ADD COLUMN IF NOT EXISTS deleted_by  TEXT,
  ADD COLUMN IF NOT EXISTS deleted_at  TIMESTAMPTZ;

ALTER TABLE project_requests
  ADD COLUMN IF NOT EXISTS is_deleted  BOOLEAN DEFAULT FALSE,
  ADD COLUMN IF NOT EXISTS deleted_by  TEXT,
  ADD COLUMN IF NOT EXISTS deleted_at  TIMESTAMPTZ;

ALTER TABLE movement_logs
  ADD COLUMN IF NOT EXISTS is_deleted  BOOLEAN DEFAULT FALSE,
  ADD COLUMN IF NOT EXISTS deleted_by  TEXT,
  ADD COLUMN IF NOT EXISTS deleted_at  TIMESTAMPTZ;
