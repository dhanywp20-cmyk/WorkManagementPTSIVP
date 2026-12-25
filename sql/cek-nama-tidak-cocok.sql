-- Pemeriksaan akun yang namanya tidak cocok dengan data. Hanya membaca.

CREATE OR REPLACE FUNCTION nama_tidak_cocok(nama_tabel text)
RETURNS TABLE (tabel text, akun text, nama_di_data text, jumlah bigint, catatan text)
LANGUAGE plpgsql STABLE AS $fn$
BEGIN
  RETURN QUERY EXECUTE format($f$
    WITH nol AS (
      SELECT u.id, u.full_name::text AS akun
      FROM users u
      WHERE COALESCE(u.role,'') NOT IN ('admin','superadmin','team')
        AND u.full_name IS NOT NULL
        AND NOT EXISTS (SELECT 1 FROM %I t WHERE t.sales_name = u.full_name)
    ),
    kata AS (
      SELECT n.id, n.akun, w AS potongan
      FROM nol n, unnest(string_to_array(n.akun, ' ')) w
      WHERE length(w) >= 4
    )
    SELECT %L::text, k.akun, t.sales_name::text, count(*),
           CASE WHEN lower(t.sales_name) = lower(k.akun)
                THEN 'HANYA BEDA HURUF BESAR-KECIL'
                ELSE 'ejaan berbeda' END
    FROM kata k
    JOIN %I t ON t.sales_name ILIKE '%%' || k.potongan || '%%'
    GROUP BY k.akun, t.sales_name
    UNION ALL
    SELECT %L::text, n.akun, '(tidak bisa dinilai)', 0::bigint,
           'nama terlalu pendek - tidak ada kata >= 4 huruf untuk dicocokkan'
    FROM nol n
    WHERE NOT EXISTS (SELECT 1 FROM kata k WHERE k.id = n.id)
    ORDER BY 2, 4 DESC
  $f$, nama_tabel, nama_tabel, nama_tabel, nama_tabel);
END;
$fn$;

SELECT * FROM (
  SELECT * FROM nama_tidak_cocok('tickets')
  UNION ALL
  SELECT * FROM nama_tidak_cocok('reminders')
  UNION ALL
  SELECT * FROM nama_tidak_cocok('project_requests')
) r
ORDER BY (catatan = 'HANYA BEDA HURUF BESAR-KECIL') DESC, akun, tabel, jumlah DESC;
