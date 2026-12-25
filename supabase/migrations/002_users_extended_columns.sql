-- Kolom tambahan pada tabel users.

ALTER TABLE users
  ADD COLUMN IF NOT EXISTS kpi_enabled  BOOLEAN DEFAULT TRUE,
  ADD COLUMN IF NOT EXISTS divisi       VARCHAR(50),
  ADD COLUMN IF NOT EXISTS pts_type     VARCHAR(50);
