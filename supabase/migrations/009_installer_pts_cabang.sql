-- Installer dipilih dari akun PTS Cabang.

ALTER TABLE reminders
  ADD COLUMN IF NOT EXISTS installer_user_id UUID REFERENCES users(id) ON DELETE SET NULL;
