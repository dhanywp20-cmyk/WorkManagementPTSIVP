-- Daerah untuk akun PTS Cabang.

ALTER TABLE users
  ADD COLUMN IF NOT EXISTS pts_daerah TEXT;
