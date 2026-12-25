-- Catatan penerapan berkas sql/ pada basis data ini. Aman diulang.
-- Basis data yang sudah berjalan: SELECT tandai_semua_skema();
-- Berkas baru, setelah dijalankan: SELECT tandai('<nama-berkas>.sql');
-- Golongan pembatalan tidak boleh dijalankan bersama golongan lain: isinya membuka kembali akses yang sudah ditutup.

CREATE TABLE IF NOT EXISTS sql_diterapkan (
  berkas          text PRIMARY KEY,
  urutan          int  NOT NULL,
  golongan        text NOT NULL,
  diterapkan_pada timestamptz,
  catatan         text
);

COMMENT ON TABLE sql_diterapkan IS
  'Catatan berkas sql/ yang sudah dijalankan di basis data INI. Diisi manusia lewat tandai().';

INSERT INTO sql_diterapkan (berkas, urutan, golongan) VALUES
  ('incentive-pts-migration.sql', 1, 'skema'),
  ('user-hierarchy-atasan.sql', 2, 'skema'),
  ('propagate-user-rename.sql', 3, 'skema'),
  ('piket-produk-lain.sql', 4, 'skema'),
  ('lock-credentials-rls.sql', 5, 'keamanan'),
  ('unlock-credentials-rls.sql', 6, 'pembatalan'),
  ('lock-users-privileged-columns.sql', 7, 'keamanan'),
  ('lock-incentive-splits-rls.sql', 8, 'keamanan'),
  ('routing-pipeline-phase1.sql', 9, 'skema'),
  ('reminder-batch-dates.sql', 10, 'skema'),
  ('rename-mlds-to-mvi.sql', 11, 'skema'),
  ('routing-internal-review.sql', 12, 'skema'),
  ('routing-supervisor-assign.sql', 13, 'skema'),
  ('routing-project-request-internal-review.sql', 14, 'skema'),
  ('sales-routing-refine.sql', 15, 'skema'),
  ('ticket-status-pending-action.sql', 16, 'skema'),
  ('routing-supervisor-stage.sql', 17, 'skema'),
  ('brand-multi-internal.sql', 18, 'skema'),
  ('project-progress.sql', 19, 'skema'),
  ('project-progress-component-states.sql', 20, 'skema'),
  ('project-progress-photo-pic.sql', 21, 'skema'),
  ('storage-audit.sql', 22, 'periksa'),
  ('learning-center-essay.sql', 23, 'skema'),
  ('diagnose-top-performers.sql', 24, 'periksa'),
  ('project-progress-timeline.sql', 25, 'skema'),
  ('project-progress-reminder-link.sql', 26, 'skema'),
  ('cek-rls.sql', 27, 'periksa'),
  ('cek-policy.sql', 28, 'periksa'),
  ('rls-project-progress.sql', 29, 'keamanan'),
  ('cek-kesiapan-rls.sql', 30, 'periksa'),
  ('project-progress-weighted-issues.sql', 31, 'skema'),
  ('user-full-access-toggle.sql', 32, 'skema'),
  ('learning-center-ai-grading.sql', 33, 'skema'),
  ('learning-center-essay-answer-fix.sql', 34, 'skema'),
  ('tech-note-folder-category.sql', 35, 'skema'),
  ('design-project-brand-display-2.sql', 36, 'skema'),
  ('incentive-scheme-settings.sql', 37, 'skema'),
  ('cek-jangkauan-anon.sql', 38, 'periksa'),
  ('rls-lingkup-project.sql', 39, 'keamanan'),
  ('rapikan-policy.sql', 40, 'keamanan'),
  ('tutup-tabel-terlewat.sql', 41, 'keamanan'),
  ('rls-form-reviews.sql', 42, 'keamanan'),
  ('cek-nama-tidak-cocok.sql', 43, 'periksa'),
  ('identitas-uuid.sql', 44, 'identitas'),
  ('identitas-uuid-lanjutan.sql', 45, 'identitas'),
  ('identitas-uuid-terapkan.sql', 46, 'identitas'),
  ('identitas-uuid-usulan.sql', 47, 'identitas'),
  ('cek-akun-kembar.sql', 48, 'periksa'),
  ('identitas-uuid-putuskan.sql', 49, 'identitas'),
  ('rls-nyalakan.sql', 50, 'keamanan'),
  ('urutan-penerapan.sql', 51, 'periksa'),
  ('kunci-tabel-lanjutan.sql', 52, 'keamanan'),
  ('kunci-tabel-lanjutan-2.sql', 53, 'keamanan'),
  ('kunci-tabel-lanjutan-3.sql', 54, 'keamanan'),
  ('kunci-tabel-lanjutan-4.sql', 55, 'keamanan'),
  ('rahasia-integrasi.sql', 56, 'keamanan'),
  ('tutup-view-definer.sql', 57, 'keamanan'),
  ('paku-search-path.sql', 58, 'keamanan'),
  ('tandai-produksi.sql', 59, 'periksa'),
  ('periksa-menyeluruh.sql', 60, 'periksa'),
  ('pengaturan-merek.sql', 61, 'keamanan'),
  ('kunci-tabel-users.sql', 62, 'keamanan'),
  ('incentive-skema-versi.sql', 63, 'skema'),
  ('incentive-lingkup-brand.sql', 64, 'skema'),
  ('incentive-skema-proposal-2026.sql', 65, 'skema'),
  ('incentive-keluarkan-proyek.sql', 66, 'skema'),
  ('learning-center-essay-gambar.sql', 67, 'skema'),
  ('learning-center-urutan-soal.sql', 68, 'skema'),
  ('perbaikan-unggah-jawaban-gambar.sql', 69, 'perbaikan'),
  ('incentive-kelompok-proyek.sql', 70, 'skema')
ON CONFLICT (berkas) DO UPDATE
  SET urutan = EXCLUDED.urutan, golongan = EXCLUDED.golongan;

CREATE OR REPLACE FUNCTION tandai(nama_berkas text, ket text DEFAULT NULL)
RETURNS text
LANGUAGE plpgsql AS $fn$
DECLARE ada boolean;
BEGIN
  SELECT true INTO ada FROM sql_diterapkan WHERE berkas = nama_berkas;
  IF ada IS NOT TRUE THEN

    INSERT INTO sql_diterapkan (berkas, urutan, golongan, diterapkan_pada, catatan)
    VALUES (nama_berkas,
            COALESCE((SELECT max(urutan) FROM sql_diterapkan), 0) + 1,
            'tambahan', now(), ket);
    RETURN nama_berkas || ': dicatat sebagai berkas tambahan, ditandai diterapkan.';
  END IF;
  IF (SELECT golongan FROM sql_diterapkan WHERE berkas = nama_berkas) = 'pembatalan' THEN

    RETURN nama_berkas || ': DITOLAK - ini berkas pembatalan darurat, bukan langkah penerapan.';
  END IF;
  UPDATE sql_diterapkan
     SET diterapkan_pada = now(), catatan = COALESCE(ket, catatan)
   WHERE berkas = nama_berkas;
  RETURN nama_berkas || ': ditandai diterapkan.';
END $fn$;

CREATE OR REPLACE FUNCTION batalkan_tandai(nama_berkas text)
RETURNS text
LANGUAGE plpgsql AS $fn$
BEGIN
  UPDATE sql_diterapkan SET diterapkan_pada = NULL WHERE berkas = nama_berkas;
  RETURN nama_berkas || ': penandaan dibatalkan.';
END $fn$;

CREATE OR REPLACE FUNCTION tandai_semua_skema(batas_urutan int DEFAULT 58)
RETURNS text
LANGUAGE plpgsql AS $fn$
DECLARE n int;
BEGIN
  UPDATE sql_diterapkan
     SET diterapkan_pada = now(),
         catatan = COALESCE(catatan, 'ditandai borongan - platform sudah berjalan')
   WHERE golongan = 'skema'
     AND diterapkan_pada IS NULL
     AND urutan <= batas_urutan;
  GET DIAGNOSTICS n = ROW_COUNT;
  RETURN n || ' berkas skema (urutan <= ' || batas_urutan || ') ditandai diterapkan. '
           || 'Berkas di atas batas itu tandai satu per satu dengan tandai().';
END $fn$;

SELECT urutan, golongan, berkas,
       CASE WHEN golongan = 'pembatalan'         THEN 'JANGAN JALANKAN - darurat saja'
            WHEN golongan = 'periksa'            THEN 'alat baca'
            WHEN diterapkan_pada IS NOT NULL     THEN 'sudah'
            ELSE                                      'BELUM' END AS status,
       diterapkan_pada, catatan
FROM sql_diterapkan
ORDER BY (CASE WHEN golongan='pembatalan' THEN 3
               WHEN golongan='periksa' THEN 2
               WHEN diterapkan_pada IS NULL THEN 0 ELSE 1 END), urutan;
