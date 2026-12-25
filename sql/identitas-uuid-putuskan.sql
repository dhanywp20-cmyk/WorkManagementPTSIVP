-- Identitas UUID: menyetujui usulan dengan kecocokan kuat secara sekaligus.
-- Dijalankan setelah identitas-uuid-usulan.sql dan sebelum identitas-uuid-terapkan.sql.

CREATE OR REPLACE FUNCTION jejak_akun(p_id uuid) RETURNS bigint
LANGUAGE sql STABLE AS $$
  WITH akun AS (SELECT lower(btrim(username)) AS un FROM users WHERE id = p_id)
  SELECT

      (SELECT count(*) FROM tickets            WHERE sales_user_id  = p_id)
    + (SELECT count(*) FROM tickets            WHERE assign_user_id = p_id)
    + (SELECT count(*) FROM reminders          WHERE sales_user_id  = p_id)
    + (SELECT count(*) FROM reminders          WHERE assign_user_id = p_id)
    + (SELECT count(*) FROM project_requests   WHERE sales_user_id  = p_id)
    + (SELECT count(*) FROM project_requests   WHERE assign_user_id = p_id)
    + (SELECT count(*) FROM project_requests   WHERE requester_id   = p_id)
    + (SELECT count(*) FROM form_reviews       WHERE sales_user_id  = p_id)
    + (SELECT count(*) FROM form_reviews       WHERE guest_user_id  = p_id)
    + (SELECT count(*) FROM progress_projects  WHERE sales_user_id  = p_id)
    + (SELECT count(*) FROM progress_locations WHERE sales_user_id  = p_id)
    + (SELECT count(*) FROM progress_locations WHERE pic_user_id    = p_id)

    + (SELECT count(*) FROM tickets      t, akun a WHERE lower(btrim(t.created_by))     = a.un)
    + (SELECT count(*) FROM reminders    r, akun a WHERE lower(btrim(r.created_by))     = a.un)
    + (SELECT count(*) FROM reminders    r, akun a WHERE lower(btrim(r.assigned_to))    = a.un)
    + (SELECT count(*) FROM form_reviews f, akun a WHERE lower(btrim(f.guest_username)) = a.un);
$$;

SELECT setujui(t.tabel, t.kolom, t.nilai) AS hasil_bagian_1
FROM (
  SELECT DISTINCT c.tabel, c.kolom, c.nilai
  FROM identitas_calon c
  WHERE c.cara IN ('kata utuh', 'nama akun ada di dalam nilai')
    AND (SELECT count(DISTINCT c2.user_id) FROM identitas_calon c2
          WHERE c2.tabel = c.tabel AND c2.kolom = c.kolom AND c2.nilai = c.nilai) = 1
    AND (c.cara <> 'nama akun ada di dalam nilai'
         OR array_length(regexp_split_to_array(
              btrim(regexp_replace(lower(c.nama_akun), '[^a-z0-9]+', ' ', 'g')), ' '), 1) >= 2)
) t;

SELECT setujui_ke(p.tabel, p.kolom, p.nilai, p.username) AS hasil_bagian_2
FROM (
  SELECT c.tabel, c.kolom, c.nilai,
         (SELECT u.username FROM identitas_calon c2 JOIN users u ON u.id = c2.user_id
           WHERE c2.tabel = c.tabel AND c2.kolom = c.kolom AND c2.nilai = c.nilai
           ORDER BY jejak_akun(c2.user_id) DESC, u.username
           LIMIT 1) AS username
  FROM identitas_calon c
  GROUP BY c.tabel, c.kolom, c.nilai
  HAVING count(DISTINCT c.user_id) > 1

     AND count(DISTINCT lower(btrim(
           (SELECT u.full_name FROM users u WHERE u.id = c.user_id)))) = 1

     AND (SELECT count(*) FROM (
            SELECT jejak_akun(c3.user_id) AS j
            FROM identitas_calon c3
            WHERE c3.tabel = c.tabel AND c3.kolom = c.kolom AND c3.nilai = c.nilai
            GROUP BY c3.user_id
            ORDER BY j DESC LIMIT 1
          ) atas
          WHERE atas.j > (SELECT COALESCE(min(j), -1) FROM (
            SELECT jejak_akun(c4.user_id) AS j
            FROM identitas_calon c4
            WHERE c4.tabel = c.tabel AND c4.kolom = c.kolom AND c4.nilai = c.nilai
            GROUP BY c4.user_id) bawah)) = 1
) p
WHERE p.username IS NOT NULL;

SELECT setujui_ke(s.tabel, s.kolom, s.nilai, u.username) AS hasil_bagian_3
FROM identitas_sisa s
CROSS JOIN LATERAL (
  SELECT username FROM users
   WHERE full_name ILIKE '%Rafi Muhammadi%'
   ORDER BY full_name LIMIT 1
) u
WHERE regexp_replace(lower(s.nilai), '[^a-z]', '', 'g') IN ('rafii', 'rafi');

DROP FUNCTION jejak_akun(uuid);

SELECT * FROM (
  SELECT 1 AS urut, u.tabel, u.kolom, u.nilai, u.jumlah_baris,
         'DISETUJUI' AS status, u.nama_akun AS keterangan, u.cara
  FROM identitas_usulan u

  UNION ALL

  SELECT 2, s.tabel, s.kolom, s.nilai, s.jumlah_baris,
         'BELUM DIPUTUSKAN',
         CASE
           WHEN n.jml = 0 THEN 'tidak ada calon - biarkan saja'
           WHEN n.jml > 1 THEN 'calonnya ' || n.jml || ' orang: ' || COALESCE(n.nama,'-')
                                || ' - pakai setujui_ke() untuk menyebut yang mana'
           WHEN n.cara_paling = 'awalan kata' THEN 'cocok hanya sebagai awalan kata ('
                                || COALESCE(n.nama,'-') || ') - buka BAGIAN 4 kalau setuju'
           ELSE 'calon tunggal (' || COALESCE(n.nama,'-') || ') tapi nama akunnya satu kata'
         END,
         n.cara_paling
  FROM identitas_sisa s
  LEFT JOIN LATERAL (
    SELECT count(DISTINCT c.user_id) AS jml,
           string_agg(DISTINCT c.nama_akun, ' | ') AS nama,
           string_agg(DISTINCT c.cara, ' | ') AS cara_paling
    FROM identitas_calon c
    WHERE c.tabel = s.tabel AND c.kolom = s.kolom AND c.nilai = s.nilai
  ) n ON true
  WHERE NOT EXISTS (SELECT 1 FROM identitas_usulan u
                     WHERE u.tabel = s.tabel AND u.kolom = s.kolom AND u.nilai = s.nilai)
) r
ORDER BY urut, jumlah_baris DESC, tabel, kolom, nilai;
