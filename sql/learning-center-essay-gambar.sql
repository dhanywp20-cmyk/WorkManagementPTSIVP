-- Learning Center: jawaban essay berupa gambar.

ALTER TABLE lc_questions
  ADD COLUMN IF NOT EXISTS answer_format TEXT NOT NULL DEFAULT 'text';

ALTER TABLE lc_questions DROP CONSTRAINT IF EXISTS lc_questions_answer_format_check;
ALTER TABLE lc_questions
  ADD CONSTRAINT lc_questions_answer_format_check
  CHECK (answer_format IN ('text', 'image'));

COMMENT ON COLUMN lc_questions.answer_format IS
  'Bentuk jawaban soal essay: text = diketik, image = unggah foto. Diabaikan untuk soal abcd.';

ALTER TABLE lc_answers
  ADD COLUMN IF NOT EXISTS answer_image_url TEXT NULL,
  ADD COLUMN IF NOT EXISTS answer_thumb_url TEXT NULL;

COMMENT ON COLUMN lc_answers.answer_image_url IS
  'Gambar jawaban ukuran penuh (maks 1600px). Dibuka hanya saat penilai mengklik.';
COMMENT ON COLUMN lc_answers.answer_thumb_url IS
  'Pratinjau 320px untuk daftar penilaian. Dipisah demi menekan egress - lihat catatan di berkas ini.';

INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'learning-answers', 'learning-answers', TRUE,

  5242880,
  ARRAY['image/jpeg', 'image/webp', 'image/png']
)
ON CONFLICT (id) DO UPDATE
  SET public             = EXCLUDED.public,
      file_size_limit    = EXCLUDED.file_size_limit,
      allowed_mime_types = EXCLUDED.allowed_mime_types;

DROP POLICY IF EXISTS jawaban_gambar_baca  ON storage.objects;
DROP POLICY IF EXISTS jawaban_gambar_tulis ON storage.objects;

CREATE POLICY jawaban_gambar_baca ON storage.objects
  FOR SELECT TO anon, authenticated
  USING (bucket_id = 'learning-answers');

CREATE POLICY jawaban_gambar_tulis ON storage.objects
  FOR INSERT TO anon, authenticated
  WITH CHECK (bucket_id = 'learning-answers' AND jwt_claim('sub') <> '');

SELECT
  (SELECT COUNT(*) FROM information_schema.columns
     WHERE table_name = 'lc_questions' AND column_name = 'answer_format')    AS kolom_format,
  (SELECT COUNT(*) FROM information_schema.columns
     WHERE table_name = 'lc_answers' AND column_name = 'answer_image_url')   AS kolom_gambar,
  (SELECT COUNT(*) FROM information_schema.columns
     WHERE table_name = 'lc_answers' AND column_name = 'answer_thumb_url')   AS kolom_thumb,
  (SELECT COUNT(*) FROM storage.buckets WHERE id = 'learning-answers')       AS bucket,
  (SELECT COUNT(*) FROM pg_policies WHERE schemaname = 'storage'
     AND tablename = 'objects' AND policyname LIKE 'jawaban_gambar%')        AS kebijakan;
