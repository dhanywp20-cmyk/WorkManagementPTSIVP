-- Mencatat berkas SQL yang terbukti sudah dijalankan di produksi.
-- Berkas lain ditandai satu per satu: SELECT tandai('<nama-berkas>.sql');

SELECT tandai_semua_skema() AS hasil_skema;

SELECT tandai(b, 'terbukti dari hasil pemeriksaan di sesi audit') AS hasil
FROM unnest(ARRAY[
  'lock-credentials-rls.sql',
  'lock-users-privileged-columns.sql',
  'rapikan-policy.sql',
  'tutup-tabel-terlewat.sql',
  'rls-form-reviews.sql',
  'rls-lingkup-project.sql',
  'identitas-uuid.sql',
  'identitas-uuid-lanjutan.sql',
  'identitas-uuid-usulan.sql',
  'identitas-uuid-terapkan.sql',
  'urutan-penerapan.sql'
]) AS b;

SELECT urutan, golongan, berkas,
       CASE WHEN golongan = 'pembatalan'     THEN 'JANGAN JALANKAN - darurat saja'
            WHEN golongan = 'periksa'        THEN 'alat baca'
            WHEN diterapkan_pada IS NOT NULL THEN 'sudah'
            ELSE                                  'BELUM' END AS status,
       diterapkan_pada
FROM sql_diterapkan
ORDER BY (CASE WHEN golongan='pembatalan' THEN 3
               WHEN golongan='periksa' THEN 2
               WHEN diterapkan_pada IS NULL THEN 0 ELSE 1 END), urutan;
