-- Identitas UUID, tahap 2: melengkapi baris yang belum terpetakan. Aman diulang.

UPDATE form_reviews f SET sales_user_id = r.sales_user_id
  FROM reminders r
  WHERE f.reminder_id = r.id AND f.sales_user_id IS NULL AND r.sales_user_id IS NOT NULL;

UPDATE form_reviews f SET guest_user_id = r.sales_user_id
  FROM reminders r
  WHERE f.reminder_id = r.id AND f.guest_user_id IS NULL AND r.sales_user_id IS NOT NULL;

UPDATE progress_projects p SET sales_user_id = r.sales_user_id
  FROM reminders r
  WHERE p.source_reminder_id = r.id AND p.sales_user_id IS NULL AND r.sales_user_id IS NOT NULL;

UPDATE progress_locations l SET sales_user_id = r.sales_user_id
  FROM reminders r
  WHERE l.source_reminder_id = r.id AND l.sales_user_id IS NULL AND r.sales_user_id IS NOT NULL;

UPDATE progress_locations l SET pic_user_id = r.assign_user_id
  FROM reminders r
  WHERE l.source_reminder_id = r.id AND l.pic_user_id IS NULL AND r.assign_user_id IS NOT NULL;

CREATE OR REPLACE VIEW akun_nama_longgar AS
  SELECT lower(btrim(full_name)) AS kunci, (array_agg(id))[1] AS id
  FROM users
  WHERE full_name IS NOT NULL AND btrim(full_name) <> ''
  GROUP BY 1 HAVING count(*) = 1;

CREATE OR REPLACE VIEW akun_username AS
  SELECT lower(btrim(username)) AS kunci, (array_agg(id))[1] AS id
  FROM users
  WHERE username IS NOT NULL AND btrim(username) <> ''
  GROUP BY 1 HAVING count(*) = 1;

CREATE OR REPLACE VIEW kunci_nama_terpakai AS
  SELECT DISTINCT lower(btrim(full_name)) AS kunci
  FROM users WHERE full_name IS NOT NULL AND btrim(full_name) <> '';

UPDATE tickets t SET sales_user_id = a.id FROM akun_nama_longgar a
  WHERE lower(btrim(t.sales_name)) = a.kunci AND t.sales_user_id IS NULL;
UPDATE tickets t SET assign_user_id = a.id FROM akun_nama_longgar a
  WHERE lower(btrim(t.assign_name)) = a.kunci AND t.assign_user_id IS NULL;

UPDATE reminders r SET sales_user_id = a.id FROM akun_nama_longgar a
  WHERE lower(btrim(r.sales_name)) = a.kunci AND r.sales_user_id IS NULL;

UPDATE project_requests p SET sales_user_id = a.id FROM akun_nama_longgar a
  WHERE lower(btrim(p.sales_name)) = a.kunci AND p.sales_user_id IS NULL;
UPDATE project_requests p SET assign_user_id = a.id FROM akun_nama_longgar a
  WHERE lower(btrim(p.assign_name)) = a.kunci AND p.assign_user_id IS NULL;

UPDATE form_reviews f SET sales_user_id = a.id FROM akun_nama_longgar a
  WHERE lower(btrim(f.sales_name)) = a.kunci AND f.sales_user_id IS NULL;

UPDATE progress_projects pp SET sales_user_id = a.id FROM akun_nama_longgar a
  WHERE lower(btrim(pp.sales_name)) = a.kunci AND pp.sales_user_id IS NULL;
UPDATE progress_locations pl SET sales_user_id = a.id FROM akun_nama_longgar a
  WHERE lower(btrim(pl.sales_name)) = a.kunci AND pl.sales_user_id IS NULL;
UPDATE progress_locations pl SET pic_user_id = a.id FROM akun_nama_longgar a
  WHERE lower(btrim(pl.pic) ) = a.kunci AND pl.pic_user_id IS NULL;

UPDATE form_reviews f SET guest_user_id = a.id FROM akun_username a
  WHERE lower(btrim(f.guest_username)) = a.kunci AND f.guest_user_id IS NULL;

UPDATE reminders r SET assign_user_id = a.id FROM akun_username a
  WHERE lower(btrim(r.assigned_to)) = a.kunci AND r.assign_user_id IS NULL;

UPDATE tickets t SET sales_user_id = a.id FROM akun_username a
  WHERE lower(btrim(t.sales_name)) = a.kunci AND t.sales_user_id IS NULL
    AND NOT EXISTS (SELECT 1 FROM kunci_nama_terpakai k WHERE k.kunci = lower(btrim(t.sales_name)));
UPDATE tickets t SET assign_user_id = a.id FROM akun_username a
  WHERE lower(btrim(t.assign_name)) = a.kunci AND t.assign_user_id IS NULL
    AND NOT EXISTS (SELECT 1 FROM kunci_nama_terpakai k WHERE k.kunci = lower(btrim(t.assign_name)));

UPDATE reminders r SET sales_user_id = a.id FROM akun_username a
  WHERE lower(btrim(r.sales_name)) = a.kunci AND r.sales_user_id IS NULL
    AND NOT EXISTS (SELECT 1 FROM kunci_nama_terpakai k WHERE k.kunci = lower(btrim(r.sales_name)));

UPDATE project_requests p SET sales_user_id = a.id FROM akun_username a
  WHERE lower(btrim(p.sales_name)) = a.kunci AND p.sales_user_id IS NULL
    AND NOT EXISTS (SELECT 1 FROM kunci_nama_terpakai k WHERE k.kunci = lower(btrim(p.sales_name)));
UPDATE project_requests p SET assign_user_id = a.id FROM akun_username a
  WHERE lower(btrim(p.assign_name)) = a.kunci AND p.assign_user_id IS NULL
    AND NOT EXISTS (SELECT 1 FROM kunci_nama_terpakai k WHERE k.kunci = lower(btrim(p.assign_name)));

UPDATE form_reviews f SET sales_user_id = a.id FROM akun_username a
  WHERE lower(btrim(f.sales_name)) = a.kunci AND f.sales_user_id IS NULL
    AND NOT EXISTS (SELECT 1 FROM kunci_nama_terpakai k WHERE k.kunci = lower(btrim(f.sales_name)));

UPDATE progress_locations pl SET pic_user_id = a.id FROM akun_username a
  WHERE lower(btrim(pl.pic)) = a.kunci AND pl.pic_user_id IS NULL
    AND NOT EXISTS (SELECT 1 FROM kunci_nama_terpakai k WHERE k.kunci = lower(btrim(pl.pic)));

UPDATE form_reviews f SET sales_user_id = r.sales_user_id
  FROM reminders r
  WHERE f.reminder_id = r.id AND f.sales_user_id IS NULL AND r.sales_user_id IS NOT NULL;
UPDATE form_reviews f SET guest_user_id = r.sales_user_id
  FROM reminders r
  WHERE f.reminder_id = r.id AND f.guest_user_id IS NULL AND r.sales_user_id IS NOT NULL;
UPDATE progress_projects p SET sales_user_id = r.sales_user_id
  FROM reminders r
  WHERE p.source_reminder_id = r.id AND p.sales_user_id IS NULL AND r.sales_user_id IS NOT NULL;
UPDATE progress_locations l SET sales_user_id = r.sales_user_id
  FROM reminders r
  WHERE l.source_reminder_id = r.id AND l.sales_user_id IS NULL AND r.sales_user_id IS NOT NULL;
UPDATE progress_locations l SET pic_user_id = r.assign_user_id
  FROM reminders r
  WHERE l.source_reminder_id = r.id AND l.pic_user_id IS NULL AND r.assign_user_id IS NOT NULL;

DROP VIEW akun_nama_longgar;
DROP VIEW akun_username;
DROP VIEW kunci_nama_terpakai;

SELECT tabel, kolom, nilai, jumlah_baris, sebab, paling_mirip
FROM (
  SELECT tabel, kolom, nilai, count(*)::bigint AS jumlah_baris,
         CASE WHEN (SELECT count(*) FROM users u
                    WHERE lower(btrim(u.full_name)) = lower(btrim(nilai))) > 1
              THEN 'dimiliki lebih dari satu akun'
              ELSE 'tidak cocok dengan akun mana pun' END AS sebab,
         (SELECT string_agg(DISTINCT u.full_name, ' | ')
            FROM users u
           WHERE length(btrim(nilai)) >= 4
             AND (u.full_name ILIKE '%' || btrim(nilai) || '%'
                  OR btrim(nilai) ILIKE '%' || u.full_name || '%')) AS paling_mirip
  FROM (
    SELECT 'tickets' AS tabel, 'sales_name' AS kolom, sales_name AS nilai FROM tickets
      WHERE sales_user_id IS NULL AND sales_name IS NOT NULL AND btrim(sales_name) <> ''
    UNION ALL SELECT 'tickets', 'assign_name', assign_name FROM tickets
      WHERE assign_user_id IS NULL AND assign_name IS NOT NULL AND btrim(assign_name) <> ''
    UNION ALL SELECT 'reminders', 'sales_name', sales_name FROM reminders
      WHERE sales_user_id IS NULL AND sales_name IS NOT NULL AND btrim(sales_name) <> ''
    UNION ALL SELECT 'reminders', 'assigned_to', assigned_to FROM reminders
      WHERE assign_user_id IS NULL AND assigned_to IS NOT NULL AND btrim(assigned_to) <> ''
    UNION ALL SELECT 'project_requests', 'sales_name', sales_name FROM project_requests
      WHERE sales_user_id IS NULL AND sales_name IS NOT NULL AND btrim(sales_name) <> ''
    UNION ALL SELECT 'project_requests', 'assign_name', assign_name FROM project_requests
      WHERE assign_user_id IS NULL AND assign_name IS NOT NULL AND btrim(assign_name) <> ''
    UNION ALL SELECT 'form_reviews', 'sales_name', sales_name FROM form_reviews
      WHERE sales_user_id IS NULL AND sales_name IS NOT NULL AND btrim(sales_name) <> ''
    UNION ALL SELECT 'form_reviews', 'guest_username', guest_username FROM form_reviews
      WHERE guest_user_id IS NULL AND guest_username IS NOT NULL AND btrim(guest_username) <> ''
    UNION ALL SELECT 'progress_projects', 'sales_name', sales_name FROM progress_projects
      WHERE sales_user_id IS NULL AND sales_name IS NOT NULL AND btrim(sales_name) <> ''
    UNION ALL SELECT 'progress_locations', 'sales_name', sales_name FROM progress_locations
      WHERE sales_user_id IS NULL AND sales_name IS NOT NULL AND btrim(sales_name) <> ''
    UNION ALL SELECT 'progress_locations', 'pic', pic FROM progress_locations
      WHERE pic_user_id IS NULL AND pic IS NOT NULL AND btrim(pic) <> ''
  ) sisa
  GROUP BY tabel, kolom, nilai
) r
ORDER BY jumlah_baris DESC, tabel, kolom, nilai;
