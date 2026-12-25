-- Learning Center: kolom answer menerima jawaban essay.

ALTER TABLE lc_answers ALTER COLUMN answer DROP NOT NULL;

ALTER TABLE lc_answers DROP CONSTRAINT IF EXISTS lc_answers_answer_check;

ALTER TABLE lc_answers
  ADD CONSTRAINT lc_answers_answer_check
  CHECK (answer IS NULL OR answer = '' OR answer IN ('A', 'B', 'C', 'D'));

SELECT conname, pg_get_constraintdef(oid) AS definisi
FROM pg_constraint
WHERE conrelid = 'lc_answers'::regclass
  AND conname = 'lc_answers_answer_check';
