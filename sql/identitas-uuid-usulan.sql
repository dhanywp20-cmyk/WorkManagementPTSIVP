-- Identitas UUID: menyusun usulan akun untuk nilai yang belum terpetakan. Tidak mengubah data.
-- Setujui: SELECT setujui('<nilai>'); atau SELECT setujui_ke('<tabel>', '<kolom>', '<nilai>', '<username>');

DROP TABLE IF EXISTS identitas_sisa;
CREATE TABLE identitas_sisa AS
  SELECT 'tickets' AS tabel, 'sales_name' AS kolom, sales_name AS nilai, count(*)::bigint AS jumlah_baris
    FROM tickets WHERE sales_user_id IS NULL AND btrim(COALESCE(sales_name,'')) <> '' GROUP BY 3
  UNION ALL
  SELECT 'tickets', 'assign_name', assign_name, count(*)
    FROM tickets WHERE assign_user_id IS NULL AND btrim(COALESCE(assign_name,'')) <> '' GROUP BY 3
  UNION ALL
  SELECT 'reminders', 'sales_name', sales_name, count(*)
    FROM reminders WHERE sales_user_id IS NULL AND btrim(COALESCE(sales_name,'')) <> '' GROUP BY 3
  UNION ALL
  SELECT 'reminders', 'assigned_to', assigned_to, count(*)
    FROM reminders WHERE assign_user_id IS NULL AND btrim(COALESCE(assigned_to,'')) <> '' GROUP BY 3
  UNION ALL
  SELECT 'project_requests', 'sales_name', sales_name, count(*)
    FROM project_requests WHERE sales_user_id IS NULL AND btrim(COALESCE(sales_name,'')) <> '' GROUP BY 3
  UNION ALL
  SELECT 'project_requests', 'assign_name', assign_name, count(*)
    FROM project_requests WHERE assign_user_id IS NULL AND btrim(COALESCE(assign_name,'')) <> '' GROUP BY 3
  UNION ALL
  SELECT 'form_reviews', 'sales_name', sales_name, count(*)
    FROM form_reviews WHERE sales_user_id IS NULL AND btrim(COALESCE(sales_name,'')) <> '' GROUP BY 3
  UNION ALL
  SELECT 'form_reviews', 'guest_username', guest_username, count(*)
    FROM form_reviews WHERE guest_user_id IS NULL AND btrim(COALESCE(guest_username,'')) <> '' GROUP BY 3
  UNION ALL
  SELECT 'progress_projects', 'sales_name', sales_name, count(*)
    FROM progress_projects WHERE sales_user_id IS NULL AND btrim(COALESCE(sales_name,'')) <> '' GROUP BY 3
  UNION ALL
  SELECT 'progress_locations', 'sales_name', sales_name, count(*)
    FROM progress_locations WHERE sales_user_id IS NULL AND btrim(COALESCE(sales_name,'')) <> '' GROUP BY 3
  UNION ALL
  SELECT 'progress_locations', 'pic', pic, count(*)
    FROM progress_locations WHERE pic_user_id IS NULL AND btrim(COALESCE(pic,'')) <> '' GROUP BY 3;

CREATE OR REPLACE FUNCTION rapi(t text) RETURNS text
LANGUAGE sql IMMUTABLE AS $$
  SELECT ' ' || btrim(regexp_replace(lower(COALESCE(t,'')), '[^a-z0-9]+', ' ', 'g')) || ' ';
$$;

DROP TABLE IF EXISTS identitas_calon;
CREATE TABLE identitas_calon AS
  SELECT s.tabel, s.kolom, s.nilai, s.jumlah_baris,
         u.id AS user_id, u.full_name AS nama_akun,

         CASE
           WHEN rapi(u.full_name) LIKE '% ' || btrim(rapi(s.nilai)) || ' %' THEN 'kata utuh'
           WHEN rapi(s.nilai) LIKE '% ' || btrim(rapi(u.full_name)) || ' %' THEN 'nama akun ada di dalam nilai'
           ELSE 'awalan kata'
         END AS cara
  FROM identitas_sisa s
  JOIN users u
    ON length(btrim(regexp_replace(lower(s.nilai), '[^a-z0-9]+', '', 'g'))) >= 4
   AND btrim(COALESCE(u.full_name,'')) <> ''
   AND (

         rapi(u.full_name) LIKE '%' || btrim(rapi(s.nilai)) || ' %'
         OR rapi(u.full_name) LIKE '% ' || btrim(rapi(s.nilai)) || '%'

         OR rapi(s.nilai) LIKE '%' || btrim(rapi(u.full_name)) || ' %'
       );

DROP TABLE IF EXISTS identitas_usulan;
CREATE TABLE identitas_usulan (
  tabel        text NOT NULL,
  kolom        text NOT NULL,
  nilai        text NOT NULL,
  jumlah_baris bigint,
  user_id      uuid NOT NULL,
  nama_akun    text,
  cara         text
);

DROP FUNCTION rapi(text);

CREATE OR REPLACE FUNCTION setujui(p_tabel text, p_kolom text, p_nilai text)
RETURNS text LANGUAGE plpgsql AS $fn$
DECLARE jml int; nama text;
BEGIN
  SELECT count(DISTINCT user_id), string_agg(DISTINCT nama_akun, ' | ')
    INTO jml, nama
  FROM identitas_calon
  WHERE tabel = p_tabel AND kolom = p_kolom AND nilai = p_nilai;

  IF jml = 0 THEN
    RETURN format('DITOLAK: %s.%s = %L tidak punya calon. Pakai setujui_ke() '
                  'kalau Anda tahu sendiri akunnya.', p_tabel, p_kolom, p_nilai);
  ELSIF jml > 1 THEN
    RETURN format('DITOLAK: %s.%s = %L punya %s calon (%s). Pakai setujui_ke() '
                  'untuk menyebut yang mana.', p_tabel, p_kolom, p_nilai, jml, nama);
  END IF;

  DELETE FROM identitas_usulan
   WHERE tabel = p_tabel AND kolom = p_kolom AND nilai = p_nilai;
  INSERT INTO identitas_usulan (tabel, kolom, nilai, jumlah_baris, user_id, nama_akun, cara)
  SELECT DISTINCT tabel, kolom, nilai, jumlah_baris, user_id, nama_akun, cara
  FROM identitas_calon
  WHERE tabel = p_tabel AND kolom = p_kolom AND nilai = p_nilai;

  RETURN format('OK: %s.%s = %L -> %s', p_tabel, p_kolom, p_nilai, nama);
END $fn$;

CREATE OR REPLACE FUNCTION setujui(p_nilai text)
RETURNS SETOF text LANGUAGE plpgsql AS $fn$
DECLARE r record;
BEGIN
  FOR r IN SELECT DISTINCT tabel, kolom FROM identitas_calon WHERE nilai = p_nilai
  LOOP
    RETURN NEXT setujui(r.tabel, r.kolom, p_nilai);
  END LOOP;
  IF NOT FOUND THEN
    RETURN NEXT format('DITOLAK: %L tidak punya calon di tabel mana pun.', p_nilai);
  END IF;
END $fn$;

CREATE OR REPLACE FUNCTION setujui_ke(p_tabel text, p_kolom text, p_nilai text, p_username text)
RETURNS text LANGUAGE plpgsql AS $fn$
DECLARE u record; ada bigint;
BEGIN
  SELECT id, full_name INTO u FROM users
   WHERE lower(btrim(username)) = lower(btrim(p_username));
  IF u.id IS NULL THEN
    RETURN format('DITOLAK: tidak ada akun dengan username %L.', p_username);
  END IF;

  SELECT jumlah_baris INTO ada FROM identitas_sisa
   WHERE tabel = p_tabel AND kolom = p_kolom AND nilai = p_nilai;
  IF ada IS NULL THEN
    RETURN format('DITOLAK: %s.%s = %L tidak ada di daftar yang belum terpetakan. '
                  'Salah ketik, atau baris itu sudah punya uuid.', p_tabel, p_kolom, p_nilai);
  END IF;

  DELETE FROM identitas_usulan
   WHERE tabel = p_tabel AND kolom = p_kolom AND nilai = p_nilai;
  INSERT INTO identitas_usulan (tabel, kolom, nilai, jumlah_baris, user_id, nama_akun, cara)
  VALUES (p_tabel, p_kolom, p_nilai, ada, u.id, u.full_name, 'ditetapkan manual');

  RETURN format('OK: %s.%s = %L -> %s (%s baris)', p_tabel, p_kolom, p_nilai, u.full_name, ada);
END $fn$;

SELECT s.tabel, s.kolom, s.nilai, s.jumlah_baris,
       CASE WHEN u.sudah THEN 'SUDAH ANDA SETUJUI'
            WHEN n.jml = 1 THEN 'ADA 1 CALON - setujui sendiri kalau benar'
            WHEN n.jml > 1 THEN 'ADA BEBERAPA CALON - sebut yang mana'
            ELSE 'TANPA CALON - biarkan' END AS putusan,
       (SELECT string_agg(DISTINCT c.nama_akun, ' | ' ORDER BY c.nama_akun)
          FROM identitas_calon c
         WHERE c.tabel = s.tabel AND c.kolom = s.kolom AND c.nilai = s.nilai) AS calon,

       (SELECT string_agg(DISTINCT c.cara, ' | ')
          FROM identitas_calon c
         WHERE c.tabel = s.tabel AND c.kolom = s.kolom AND c.nilai = s.nilai) AS cara
FROM identitas_sisa s
LEFT JOIN LATERAL (
  SELECT count(DISTINCT c.user_id) AS jml FROM identitas_calon c
   WHERE c.tabel = s.tabel AND c.kolom = s.kolom AND c.nilai = s.nilai
) n ON true
LEFT JOIN LATERAL (
  SELECT true AS sudah FROM identitas_usulan iu
   WHERE iu.tabel = s.tabel AND iu.kolom = s.kolom AND iu.nilai = s.nilai LIMIT 1
) u ON true
ORDER BY (CASE WHEN n.jml = 1 THEN 1 WHEN n.jml > 1 THEN 2 ELSE 3 END),
         s.jumlah_baris DESC, s.tabel, s.kolom, s.nilai;
