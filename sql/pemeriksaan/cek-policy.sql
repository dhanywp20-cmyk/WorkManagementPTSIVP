-- Pemeriksaan isi policy RLS. Hanya membaca.

SELECT
  tablename                       AS tabel,
  policyname                      AS nama_policy,
  cmd                             AS perintah,
  roles                           AS untuk_role,
  COALESCE(qual, '—')             AS syarat_baca,
  COALESCE(with_check, '—')       AS syarat_tulis,
  CASE
    WHEN COALESCE(qual, 'true') = 'true' AND COALESCE(with_check, 'true') = 'true'
      THEN '⚠️  izinkan semua — tidak menyaring apa pun'
    ELSE '✅ benar-benar membatasi'
  END                             AS penilaian
FROM pg_policies
WHERE schemaname = 'public'
ORDER BY penilaian, tablename, policyname;
