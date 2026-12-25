-- Pemeriksaan kesiapan sebelum rls-project-progress.sql dijalankan. Hanya membaca.

WITH nama_user AS (SELECT DISTINCT full_name FROM users WHERE full_name IS NOT NULL),
gabungan AS (
  SELECT 'progress_projects'  AS tabel, p.name AS baris, p.sales_name FROM progress_projects  p
  UNION ALL
  SELECT 'progress_locations' AS tabel, l.name AS baris, l.sales_name FROM progress_locations l
)
SELECT
  tabel,
  count(*) FILTER (WHERE sales_name IS NULL)                                   AS tanpa_sales,
  count(*) FILTER (WHERE sales_name IS NOT NULL
                     AND sales_name IN (SELECT full_name FROM nama_user))      AS cocok,
  count(*) FILTER (WHERE sales_name IS NOT NULL
                     AND sales_name NOT IN (SELECT full_name FROM nama_user))  AS TIDAK_COCOK
FROM gabungan
GROUP BY tabel;

WITH nama_user AS (SELECT DISTINCT full_name FROM users WHERE full_name IS NOT NULL)
SELECT 'projects' AS asal, name AS baris, sales_name AS nama_tak_dikenal
  FROM progress_projects
 WHERE sales_name IS NOT NULL AND sales_name NOT IN (SELECT full_name FROM nama_user)
UNION ALL
SELECT 'locations', name, sales_name
  FROM progress_locations
 WHERE sales_name IS NOT NULL AND sales_name NOT IN (SELECT full_name FROM nama_user)
ORDER BY nama_tak_dikenal;

WITH nama_user AS (SELECT DISTINCT full_name FROM users WHERE full_name IS NOT NULL)
SELECT name AS lokasi, pic AS pic_tak_dikenal
  FROM progress_locations
 WHERE pic IS NOT NULL AND pic NOT IN (SELECT full_name FROM nama_user)
ORDER BY pic;

SELECT role, count(*) AS jumlah_akun,
       CASE WHEN role IN ('admin','superadmin','team') THEN 'lihat SEMUA proyek'
            ELSE 'hanya proyek yang mencatat namanya' END AS akan_melihat
FROM users GROUP BY role ORDER BY role;
