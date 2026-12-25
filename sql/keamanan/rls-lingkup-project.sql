-- Function lingkup data untuk tickets, reminders, project_requests, dan notifications. RLS dinyalakan lewat rls-nyalakan.sql.

CREATE OR REPLACE FUNCTION jwt_user_id()
RETURNS uuid
LANGUAGE sql STABLE AS $$
  SELECT NULLIF(jwt_claim('sub'), '')::uuid;
$$;

CREATE OR REPLACE FUNCTION lingkup_semua()
RETURNS boolean
LANGUAGE sql STABLE AS $$
  SELECT jwt_claim('user_role') IN ('admin', 'superadmin', 'team');
$$;

CREATE OR REPLACE FUNCTION lingkup_divisi()
RETURNS text[]
LANGUAGE sql STABLE AS $$
  SELECT CASE
    WHEN u.is_internal_sales IS NOT TRUE THEN ARRAY[]::text[]
    ELSE ARRAY(
      SELECT DISTINCT d FROM (
        SELECT m.sales_division AS d
        FROM division_ivp_mappings m
        WHERE m.ivp_id = u.id
        UNION
        SELECT u.sales_division
      ) x
      WHERE d IS NOT NULL AND d <> ''
    )
  END
  FROM users u
  WHERE u.id = jwt_user_id();
$$;

CREATE OR REPLACE FUNCTION boleh_lihat_project(
  nama_sales text, divisi text, dibuat_oleh text DEFAULT NULL
)
RETURNS boolean
LANGUAGE sql STABLE AS $$
  SELECT
    lingkup_semua()
    OR nama_sales   = jwt_full_name()
    OR dibuat_oleh  = jwt_claim('username')
    OR (divisi IS NOT NULL AND divisi = ANY (lingkup_divisi()));
$$;

GRANT EXECUTE ON FUNCTION
  jwt_user_id(), lingkup_semua(), lingkup_divisi(),
  boleh_lihat_project(text, text, text)
  TO anon, authenticated;

DROP FUNCTION IF EXISTS simulasi_lingkup(text);

CREATE OR REPLACE FUNCTION periksa_lingkup(nama_tabel text)
RETURNS TABLE (tabel text, akun text, peran text, akan_terlihat bigint,
               nama_mirip bigint, penilaian text)
LANGUAGE plpgsql STABLE AS $fn$
DECLARE kolom_dibuat text;
BEGIN

  kolom_dibuat := CASE WHEN EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_schema='public' AND table_name=nama_tabel AND column_name='created_by'
  ) THEN 't.created_by' ELSE 'NULL::text' END;

  RETURN QUERY EXECUTE format($f$
    WITH hitung AS (
      SELECT u.full_name::text AS akun, u.role::text AS peran,
        count(*) FILTER (WHERE
          u.role IN ('admin','superadmin','team')
          OR t.sales_name = u.full_name
          OR %s = u.username
          OR (t.sales_division IS NOT NULL AND t.sales_division = ANY (
                CASE WHEN u.is_internal_sales IS NOT TRUE THEN ARRAY[]::text[]
                     ELSE ARRAY(SELECT DISTINCT d FROM (
                       SELECT m.sales_division AS d FROM division_ivp_mappings m WHERE m.ivp_id=u.id
                       UNION SELECT u.sales_division) x WHERE d IS NOT NULL AND d <> '') END))
        ) AS terlihat,
        count(*) FILTER (WHERE
          t.sales_name IS DISTINCT FROM u.full_name
          AND t.sales_name ILIKE '%%' || split_part(u.full_name, ' ', 1) || '%%'
        ) AS mirip
      FROM users u CROSS JOIN %I t
      GROUP BY u.full_name, u.role, u.id, u.username, u.is_internal_sales, u.sales_division
    )
    SELECT %L::text, akun, peran, terlihat, mirip,
      CASE
        WHEN peran IN ('admin','superadmin','team') THEN 'orang dalam - lihat semua'
        WHEN terlihat > 0                           THEN 'aman'
        WHEN mirip > 0                              THEN 'PERIKSA - nol baris, tapi ada ' || mirip || ' baris bernama mirip'
        ELSE                                             'nol baris, dan memang tidak ada yang bernama mirip'
      END
    FROM hitung
    ORDER BY (CASE WHEN peran IN ('admin','superadmin','team') THEN 2
                   WHEN terlihat = 0 AND mirip > 0 THEN 0 ELSE 1 END), akun
  $f$, kolom_dibuat, nama_tabel, nama_tabel);
END;
$fn$;

SELECT * FROM (
  SELECT * FROM periksa_lingkup('tickets')
  UNION ALL
  SELECT * FROM periksa_lingkup('reminders')
  UNION ALL
  SELECT * FROM periksa_lingkup('project_requests')
) r
ORDER BY (penilaian LIKE 'PERIKSA%') DESC, tabel, akun;
