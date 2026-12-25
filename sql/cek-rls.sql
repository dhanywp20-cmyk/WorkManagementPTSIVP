-- Pemeriksaan status RLS per tabel. Hanya membaca.

SELECT
  c.relname                                   AS tabel,
  c.relrowsecurity                            AS rls_aktif,
  COALESCE(p.jumlah, 0)                       AS jumlah_policy,
  CASE
    WHEN NOT c.relrowsecurity            THEN '⚠️  TERBUKA — anon key bisa baca/tulis'
    WHEN COALESCE(p.jumlah, 0) = 0       THEN '🔒 terkunci total (RLS aktif, tanpa policy)'
    ELSE                                      '✅ terlindungi'
  END                                         AS status
FROM pg_class c
JOIN pg_namespace n ON n.oid = c.relnamespace
LEFT JOIN (
  SELECT tablename, COUNT(*) AS jumlah FROM pg_policies WHERE schemaname = 'public' GROUP BY tablename
) p ON p.tablename = c.relname
WHERE n.nspname = 'public' AND c.relkind = 'r'
ORDER BY c.relrowsecurity ASC, c.relname;
