-- Pemeriksaan menyeluruh: fondasi RLS, isi policy, status RLS, dan status penerapan. Hanya membaca.

SELECT bagian, hal, nilai, penilaian FROM (

  SELECT 1 AS urut, 'A. FONDASI' AS bagian, f AS hal,
         CASE WHEN ada THEN 'ada' ELSE 'TIDAK ADA' END AS nilai,
         CASE WHEN ada THEN 'siap'
              ELSE 'BELUM ADA - nyalakan_rls() akan menolak jalan' END AS penilaian
  FROM (
    SELECT f, EXISTS (SELECT 1 FROM pg_proc p JOIN pg_namespace n ON n.oid = p.pronamespace
                       WHERE n.nspname = 'public' AND p.proname = f) AS ada
    FROM unnest(ARRAY['jwt_claim','jwt_full_name','jwt_user_id',
                      'lingkup_semua','lingkup_divisi','boleh_lihat_baris']) AS f
  ) a

  UNION ALL

  SELECT 2, 'B. POLICY', tablename || ' / ' || policyname || ' (' || cmd || ')',
         left(COALESCE(qual::text, '(tanpa USING)'), 90),
         CASE
           WHEN cmd = 'INSERT' THEN 'INSERT tidak punya USING - wajar'
           WHEN qual IS NULL THEN 'tanpa USING - tidak menyaring baca'
           WHEN btrim(qual::text) = 'true' THEN 'MEMBUKA SEMUA - membatalkan penyaring di tabel ini'
           WHEN qual::text ~* '(^|[^[:alnum:]_])or[[:space:]]+true([^[:alnum:]_]|$)'
                THEN 'BERAKHIR OR TRUE - terlihat menyaring, sebenarnya tidak'
           ELSE 'menyaring'
         END
  FROM pg_policies
  WHERE schemaname = 'public'
    AND tablename IN ('tickets','reminders','project_requests','notifications','form_reviews')

  UNION ALL

  SELECT 3, 'C. RLS', c.relname::text,
         CASE WHEN c.relrowsecurity THEN 'menyala' ELSE 'mati' END,
         CASE WHEN NOT c.relrowsecurity THEN 'RLS mati - anon key menjangkau seluruh isi tabel'
              WHEN NOT EXISTS (SELECT 1 FROM pg_policy p WHERE p.polrelid = c.oid)
                   THEN 'menyala TANPA policy - tabel tertutup untuk semua'
              ELSE 'menyala, lihat bagian B untuk isi aturannya' END
  FROM pg_class c JOIN pg_namespace n ON n.oid = c.relnamespace
  WHERE n.nspname = 'public'
    AND c.relname IN ('tickets','reminders','project_requests','notifications','form_reviews')

  UNION ALL

  SELECT 4, 'D. PENERAPAN', 'catatan sql_diterapkan',
         CASE WHEN to_regclass('public.sql_diterapkan') IS NULL THEN 'tabelnya belum ada'
              ELSE COALESCE((xpath('//c/text()', query_to_xml(
                     'SELECT count(*) FILTER (WHERE diterapkan_pada IS NOT NULL) || '' dari '''
                     || ' || count(*) || '' berkas ditandai'' AS c FROM sql_diterapkan',
                     false, false, '')))[1]::text, '?') END,
         CASE WHEN to_regclass('public.sql_diterapkan') IS NULL
              THEN 'jalankan sql/pemeriksaan/urutan-penerapan.sql lalu sql/pemeriksaan/tandai-produksi.sql'
              ELSE COALESCE((xpath('//c/text()', query_to_xml(
                     'SELECT ''masih menunggu: '' || string_agg(berkas, '', '' ORDER BY urutan) AS c'
                     || ' FROM sql_diterapkan WHERE diterapkan_pada IS NULL'
                     || ' AND golongan NOT IN (''periksa'',''pembatalan'')',
                     false, false, '')))[1]::text, 'semuanya sudah ditandai') END

) r
ORDER BY

  (penilaian LIKE 'MEMBUKA SEMUA%' OR penilaian LIKE 'BERAKHIR OR TRUE%'
   OR penilaian LIKE 'BELUM ADA%' OR penilaian LIKE 'RLS mati%'
   OR penilaian LIKE 'menyala TANPA policy%') DESC,
  urut, hal;
