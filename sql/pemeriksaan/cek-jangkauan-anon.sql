-- Pemeriksaan tabel yang dapat dibaca atau ditulis dengan anon key. Hanya membaca.

SELECT z.bagian, z.nama, z.keadaan, z.catatan
FROM (

  SELECT
    1 AS urut,
    'A. Kredensial & sesi' AS bagian,
    t.tabel AS nama,
    CASE
      WHEN c.oid IS NULL                THEN 'TABEL TIDAK ADA'
      WHEN NOT c.relrowsecurity         THEN 'TERBUKA PENUH'
      WHEN p.jumlah > 0                 THEN 'TERBUKA POLICY'
      ELSE                                   'TERTUTUP'
    END AS keadaan,
    CASE
      WHEN c.oid IS NULL                THEN 'lewati'
      WHEN NOT c.relrowsecurity         THEN 'BAHAYA - jalankan sql/keamanan/lock-credentials-rls.sql'
      WHEN p.jumlah > 0                 THEN 'BAHAYA - masih ada ' || p.jumlah || ' policy anon'
      ELSE                                   'aman'
    END AS catatan
  FROM (VALUES ('user_credentials'), ('user_sessions'),
               ('login_attempts'), ('password_reset_otps')) AS t(tabel)
  LEFT JOIN pg_class c
    ON c.relname = t.tabel AND c.relnamespace = 'public'::regnamespace
  LEFT JOIN LATERAL (
    SELECT count(*) AS jumlah FROM pg_policies pp
    WHERE pp.schemaname = 'public' AND pp.tablename = t.tabel
  ) p ON true

  UNION ALL

  SELECT
    2,
    'B. Trigger users',
    COALESCE(t.tgname, '(belum ada trigger)'),
    CASE
      WHEN t.tgname IS NULL     THEN 'BELUM TERPASANG'
      WHEN t.tgenabled = 'D'    THEN 'NONAKTIF'
      ELSE                           'aktif'
    END,
    CASE
      WHEN t.tgname IS NULL     THEN 'BAHAYA - jalankan sql/keamanan/lock-users-privileged-columns.sql'
      WHEN t.tgenabled = 'D'    THEN 'BAHAYA - trigger ada tapi dimatikan'
      ELSE                           'aman'
    END
  FROM (SELECT 1) x
  LEFT JOIN pg_trigger t
    ON t.tgrelid = 'public.users'::regclass AND NOT t.tgisinternal

  UNION ALL

  SELECT
    CASE
      WHEN NOT c.relrowsecurity      THEN 3
      WHEN COALESCE(p.polos,0)  > 0  THEN 4
      WHEN COALESCE(p.jumlah,0) = 0  THEN 6
      ELSE                                5
    END,
    'C. Tabel lain',
    c.relname,
    CASE
      WHEN NOT c.relrowsecurity      THEN 'TERBUKA PENUH'
      WHEN COALESCE(p.jumlah,0) = 0  THEN 'TERTUTUP'
      WHEN COALESCE(p.polos,0)  > 0  THEN 'TERBUKA POLICY'
      ELSE                                'TERSARING'
    END,
    CASE
      WHEN NOT c.relrowsecurity     THEN 'anon bisa baca & tulis seisi tabel'
      WHEN COALESCE(p.jumlah,0) = 0 THEN 'hanya service_role yang bisa masuk'
      WHEN p.perintah IS NULL       THEN p.jumlah || ' policy, semuanya bersyarat'
      WHEN p.polos < p.jumlah       THEN p.jumlah || ' policy; terbuka tanpa syarat untuk: '
                                         || p.perintah
                                         || ' - policy bersyarat di tabel ini TIDAK berlaku'
      ELSE p.jumlah || ' policy; terbuka tanpa syarat untuk: ' || p.perintah
    END
  FROM pg_class c
  JOIN pg_namespace n ON n.oid = c.relnamespace
  LEFT JOIN LATERAL (
    SELECT count(*) AS jumlah,
           count(*) FILTER (WHERE pp.tanpa_syarat) AS polos,
           string_agg(DISTINCT pp.cmd, ', ' ORDER BY pp.cmd)
             FILTER (WHERE pp.tanpa_syarat) AS perintah
    FROM (

      SELECT cmd,
             (COALESCE(qual, 'true') = 'true'
              OR qual ~* '(^|[^[:alnum:]_])or[[:space:]]+true([^[:alnum:]_]|$)')
             AND
             (COALESCE(with_check, 'true') = 'true'
              OR with_check ~* '(^|[^[:alnum:]_])or[[:space:]]+true([^[:alnum:]_]|$)') AS tanpa_syarat
      FROM pg_policies
      WHERE schemaname = 'public' AND tablename = c.relname
    ) pp
  ) p ON true
  WHERE n.nspname = 'public'
    AND c.relkind = 'r'
    AND c.relname NOT IN ('user_credentials','user_sessions',
                          'login_attempts','password_reset_otps')

) z
ORDER BY z.urut, z.nama;
