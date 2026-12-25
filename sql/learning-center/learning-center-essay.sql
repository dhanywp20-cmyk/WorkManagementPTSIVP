-- Learning Center: soal essay dan penilaian manual.

ALTER TABLE lc_questions
  ADD COLUMN IF NOT EXISTS question_type TEXT NOT NULL DEFAULT 'abcd',
  ADD COLUMN IF NOT EXISTS model_answer  TEXT NULL;

DO $$ BEGIN
  ALTER TABLE lc_questions
    ADD CONSTRAINT lc_questions_question_type_check
    CHECK (question_type IN ('abcd', 'essay'));
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

ALTER TABLE lc_questions ALTER COLUMN correct_answer DROP NOT NULL;
ALTER TABLE lc_questions ALTER COLUMN option_a DROP NOT NULL;
ALTER TABLE lc_questions ALTER COLUMN option_b DROP NOT NULL;
ALTER TABLE lc_questions ALTER COLUMN option_c DROP NOT NULL;
ALTER TABLE lc_questions ALTER COLUMN option_d DROP NOT NULL;

ALTER TABLE lc_quiz_sessions
  ADD COLUMN IF NOT EXISTS session_type TEXT NOT NULL DEFAULT 'abcd';

DO $$ BEGIN
  ALTER TABLE lc_quiz_sessions
    ADD CONSTRAINT lc_quiz_sessions_session_type_check
    CHECK (session_type IN ('abcd', 'essay'));
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

ALTER TABLE lc_quiz_attempts
  ADD COLUMN IF NOT EXISTS grading_status TEXT NOT NULL DEFAULT 'auto',
  ADD COLUMN IF NOT EXISTS graded_by UUID NULL REFERENCES users(id),
  ADD COLUMN IF NOT EXISTS graded_at TIMESTAMPTZ NULL;

DO $$ BEGIN
  ALTER TABLE lc_quiz_attempts
    ADD CONSTRAINT lc_quiz_attempts_grading_status_check
    CHECK (grading_status IN ('auto', 'pending_review', 'graded'));
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

ALTER TABLE lc_quiz_attempts ALTER COLUMN score DROP NOT NULL;
ALTER TABLE lc_quiz_attempts ALTER COLUMN passed DROP NOT NULL;

ALTER TABLE lc_answers
  ADD COLUMN IF NOT EXISTS essay_text   TEXT NULL,
  ADD COLUMN IF NOT EXISTS manual_score NUMERIC NULL;

ALTER TABLE lc_answers ALTER COLUMN answer DROP NOT NULL;
ALTER TABLE lc_answers DROP CONSTRAINT IF EXISTS lc_answers_answer_check;
ALTER TABLE lc_answers
  ADD CONSTRAINT lc_answers_answer_check
  CHECK (answer IS NULL OR answer = '' OR answer IN ('A', 'B', 'C', 'D'));

DO $$ BEGIN
  ALTER TABLE lc_answers
    ADD CONSTRAINT lc_answers_manual_score_range
    CHECK (manual_score IS NULL OR (manual_score >= 0 AND manual_score <= 100));
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

CREATE INDEX IF NOT EXISTS idx_lc_questions_type          ON lc_questions(question_type);
CREATE INDEX IF NOT EXISTS idx_lc_sessions_type           ON lc_quiz_sessions(session_type);
CREATE INDEX IF NOT EXISTS idx_lc_attempts_grading_status ON lc_quiz_attempts(grading_status);

CREATE INDEX IF NOT EXISTS idx_lc_attempts_pending
  ON lc_quiz_attempts(quiz_session_id)
  WHERE grading_status = 'pending_review';
