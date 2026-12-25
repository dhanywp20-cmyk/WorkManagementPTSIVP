-- Mencatat migrasi 027 sampai 034 yang sudah terpasang.

WITH bukti(berkas, ket, lolos) AS (
  VALUES
    ('027_tools_team.sql',                     'Tools Team: desain 3D ruang di server',            to_regclass('public.tools_desain_ruang') IS NOT NULL),
    ('028_desain_ruang_versi_request.sql',     'Versi desain 3D + tautan ke Request Design',        to_regclass('public.request_desain_ruang') IS NOT NULL
                                                                                                      AND EXISTS (SELECT 1 FROM pg_proc WHERE proname = 'tools_simpan_desain')),
    ('029_tools_led_simpan.sql',               'Tools Team: hitungan LED tersimpan',                to_regclass('public.tools_led_simpan') IS NOT NULL),
    ('030_desain_ruang_gambar_hd.sql',         'Gambar HD desain 3D',                               EXISTS (SELECT 1 FROM information_schema.columns
                                                                                                             WHERE table_name = 'tools_desain_ruang_versi' AND column_name ILIKE '%hd%')),
    ('031_piket_kegiatan_internal_terbuka.sql','Piket: kegiatan internal terbuka',                  EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'piket_tamu_detail' AND policyname = 'ptd_baca')),
    ('032_piket_hak_ubah.sql',                 'Piket: hak ubah per akun',                          EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'users' AND column_name = 'piket_ubah')
                                                                                                      AND EXISTS (SELECT 1 FROM pg_proc WHERE proname = 'piket_boleh_ubah')),
    ('033_piket_lihat_terbuka.sql',            'Piket: semua orang melihat semua',                  EXISTS (SELECT 1 FROM pg_proc WHERE proname = 'piket_akses_semua')),
    ('034_akun_pimpinan.sql',                  'Akun Pimpinan: lihat semua, hanya baca',            EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'users' AND column_name = 'pimpinan')
                                                                                                      AND EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'pimpinan_hanya_lihat_tambah'))
)
SELECT berkas,
       CASE WHEN lolos THEN tandai(berkas, ket)
            ELSE berkas || ': DILEWATI - objeknya tidak ditemukan di basis data ini (belum dijalankan?)' END AS hasil
FROM bukti
ORDER BY berkas;
