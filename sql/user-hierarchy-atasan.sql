-- Struktur organisasi: atasan langsung per user.

ALTER TABLE users ADD COLUMN IF NOT EXISTS atasan_id UUID REFERENCES users(id) ON DELETE SET NULL;
CREATE INDEX IF NOT EXISTS idx_users_atasan_id ON users(atasan_id);

UPDATE users u
SET atasan_id = m.supervisor_user_id
FROM pts_team_mappings m
WHERE u.id = m.staff_user_id
  AND u.atasan_id IS NULL;
