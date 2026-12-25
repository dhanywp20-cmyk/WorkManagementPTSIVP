-- Learning Center: kolom penilaian essay otomatis.

ALTER TABLE lc_answers
  ADD COLUMN IF NOT EXISTS ai_score    NUMERIC NULL,
  ADD COLUMN IF NOT EXISTS ai_feedback TEXT NULL;

DO $$ BEGIN
  ALTER TABLE lc_answers
    ADD CONSTRAINT lc_answers_ai_score_range
    CHECK (ai_score IS NULL OR (ai_score >= 0 AND ai_score <= 100));
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;
