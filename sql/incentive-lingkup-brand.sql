-- Incentive PTS: petugas input dibatasi pada brand masing-masing.

ALTER TABLE users
  ADD COLUMN IF NOT EXISTS incentive_brand_scope TEXT;

ALTER TABLE users DROP CONSTRAINT IF EXISTS users_incentive_brand_scope_check;
ALTER TABLE users
  ADD CONSTRAINT users_incentive_brand_scope_check
  CHECK (incentive_brand_scope IS NULL OR incentive_brand_scope IN ('MVI', 'IVP'));

COMMENT ON COLUMN users.incentive_brand_scope IS
  'Lingkup brand untuk input nominal insentif. MVI / IVP = hanya brand itu (proyek BOTH tetap terlihat). NULL = tanpa batas.';

SELECT
  (SELECT COUNT(*) FROM information_schema.columns
    WHERE table_name = 'users' AND column_name = 'incentive_brand_scope') AS kolom_terpasang,
  (SELECT COUNT(*) FROM users WHERE allow_incentive_input) AS petugas_input,
  (SELECT COUNT(*) FROM users WHERE allow_incentive_input AND incentive_brand_scope IS NULL) AS petugas_tanpa_batas,
  (SELECT COUNT(*) FROM reminders WHERE brand IS NULL) AS proyek_tanpa_brand;
