-- Password dipisahkan dari tabel users.

CREATE TABLE IF NOT EXISTS user_credentials (
  id           UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id      UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  password_hash TEXT NOT NULL,
  algorithm    TEXT NOT NULL DEFAULT 'bcrypt',
  updated_at   TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE (user_id)
);

INSERT INTO user_credentials (user_id, password_hash, algorithm)
SELECT id, password, 'bcrypt'
FROM users
WHERE password IS NOT NULL
  AND password != ''
  AND NOT EXISTS (
    SELECT 1 FROM user_credentials WHERE user_credentials.user_id = users.id
  );

CREATE OR REPLACE FUNCTION update_user_credentials_timestamp()
RETURNS TRIGGER LANGUAGE plpgsql AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_user_credentials_updated ON user_credentials;
CREATE TRIGGER trg_user_credentials_updated
  BEFORE UPDATE ON user_credentials
  FOR EACH ROW EXECUTE FUNCTION update_user_credentials_timestamp();
