-- Incentive PTS: mengeluarkan proyek dari daftar tanpa menghapus jadwalnya.

ALTER TABLE reminders
  ADD COLUMN IF NOT EXISTS incentive_excluded BOOLEAN DEFAULT FALSE;

COMMENT ON COLUMN reminders.incentive_excluded IS
  'TRUE = tidak ikut dihitung di Incentive PTS. Jadwalnya TETAP ada di Request Schedule. NULL/FALSE = ikut dihitung (bawaan).';

CREATE INDEX IF NOT EXISTS idx_reminders_incentive_excluded
  ON reminders (incentive_excluded)
  WHERE incentive_excluded IS TRUE;

SELECT
  (SELECT COUNT(*) FROM information_schema.columns
     WHERE table_name = 'reminders' AND column_name = 'incentive_excluded') AS kolom_terpasang,
  (SELECT COUNT(*) FROM reminders
     WHERE category IN ('Konfigurasi', 'Konfigurasi & Training', 'Training')
       AND status = 'done')                                                 AS proyek_insentif,
  (SELECT COUNT(*) FROM reminders WHERE incentive_excluded IS TRUE)         AS dikeluarkan;
