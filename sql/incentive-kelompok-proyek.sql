-- Incentive PTS: beberapa jadwal digabung menjadi satu proyek.

ALTER TABLE reminders
  ADD COLUMN IF NOT EXISTS incentive_group_id UUID NULL;

COMMENT ON COLUMN reminders.incentive_group_id IS
  'Beberapa jadwal yang merupakan SATU proyek insentif berbagi nilai ini. NULL = berdiri sendiri. Hanya diisi lewat keputusan manusia (tombol Gabungkan / pertanyaan saat membuat jadwal), tidak pernah otomatis.';

CREATE INDEX IF NOT EXISTS reminders_incentive_group_idx
  ON reminders (incentive_group_id)
  WHERE incentive_group_id IS NOT NULL;

SELECT
  (SELECT COUNT(*) FROM information_schema.columns
     WHERE table_name = 'reminders' AND column_name = 'incentive_group_id') AS kolom_ada,
  (SELECT COUNT(*) FROM reminders WHERE incentive_group_id IS NOT NULL)     AS sudah_dikelompokkan;

SELECT
  lower(regexp_replace(trim(project_name), '\s+', ' ', 'g')) AS nama_ternormalisasi,
  bast_date,
  count(*)                                  AS jumlah_jadwal,
  string_agg(DISTINCT category, ', ')        AS kategori,
  string_agg(DISTINCT assign_name, ', ')     AS penangan
FROM reminders
WHERE status = 'done'
  AND incentive_group_id IS NULL
  AND bast_date IS NOT NULL
  AND category IN ('Konfigurasi', 'Training', 'Konfigurasi & Training')
GROUP BY 1, 2
HAVING count(DISTINCT COALESCE(batch_id::text, id::text)) > 1
ORDER BY count(*) DESC;
