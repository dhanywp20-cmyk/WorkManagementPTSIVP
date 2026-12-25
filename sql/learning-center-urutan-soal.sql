-- Learning Center: urutan soal di dalam grup Bank Soal.

ALTER TABLE lc_questions
  ADD COLUMN IF NOT EXISTS urutan INTEGER;

COMMENT ON COLUMN lc_questions.urutan IS
  'Urutan tampil di dalam satu (material_id, batch_name). NULL = belum pernah diatur, jatuh ke created_at.';

WITH bernomor AS (
  SELECT id,
         ROW_NUMBER() OVER (
           PARTITION BY material_id, COALESCE(batch_name, '')
           ORDER BY created_at, id
         ) AS n
  FROM lc_questions
  WHERE urutan IS NULL
)
UPDATE lc_questions q
   SET urutan = b.n
  FROM bernomor b
 WHERE q.id = b.id
   AND q.urutan IS NULL;

CREATE INDEX IF NOT EXISTS lc_questions_urutan_idx
  ON lc_questions (material_id, batch_name, urutan);

SELECT
  (SELECT COUNT(*) FROM information_schema.columns
     WHERE table_name = 'lc_questions' AND column_name = 'urutan')  AS kolom_urutan,
  (SELECT COUNT(*) FROM lc_questions)                               AS total_soal,
  (SELECT COUNT(*) FROM lc_questions WHERE urutan IS NULL)          AS belum_bernomor;
