-- Learning Center: policy unggah jawaban bergambar.

DROP POLICY IF EXISTS jawaban_gambar_tulis ON storage.objects;

CREATE POLICY jawaban_gambar_tulis ON storage.objects
  FOR INSERT TO anon, authenticated
  WITH CHECK (bucket_id = 'learning-answers' AND jwt_claim('sub') <> '');

SELECT policyname, cmd, roles::text, with_check
  FROM pg_policies
 WHERE schemaname = 'storage'
   AND tablename  = 'objects'
   AND policyname LIKE 'jawaban_gambar%'
 ORDER BY policyname;
