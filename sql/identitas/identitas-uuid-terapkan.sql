-- Identitas UUID: menerapkan usulan yang sudah disetujui.
-- Berhenti tanpa mengubah data bila satu nilai menunjuk ke dua akun.

DO $terapkan$
DECLARE bentrok text;
BEGIN
  IF to_regclass('public.identitas_usulan') IS NULL THEN
    RAISE EXCEPTION 'Tabel identitas_usulan belum ada. Jalankan sql/identitas/identitas-uuid-usulan.sql dulu.';
  END IF;

  SELECT string_agg(format('%s.%s = %L', tabel, kolom, nilai), '; ')
    INTO bentrok
  FROM (SELECT tabel, kolom, nilai FROM identitas_usulan
        GROUP BY tabel, kolom, nilai HAVING count(DISTINCT user_id) > 1) b;
  IF bentrok IS NOT NULL THEN
    RAISE EXCEPTION 'Ada nilai yang diusulkan ke lebih dari satu orang: %. Buang salah satunya dulu.', bentrok;
  END IF;

  DELETE FROM identitas_usulan u
   WHERE NOT EXISTS (SELECT 1 FROM users x WHERE x.id = u.user_id);

  UPDATE tickets t SET sales_user_id = u.user_id FROM identitas_usulan u
    WHERE u.tabel='tickets' AND u.kolom='sales_name'
      AND t.sales_name = u.nilai AND t.sales_user_id IS NULL;
  UPDATE tickets t SET assign_user_id = u.user_id FROM identitas_usulan u
    WHERE u.tabel='tickets' AND u.kolom='assign_name'
      AND t.assign_name = u.nilai AND t.assign_user_id IS NULL;

  UPDATE reminders r SET sales_user_id = u.user_id FROM identitas_usulan u
    WHERE u.tabel='reminders' AND u.kolom='sales_name'
      AND r.sales_name = u.nilai AND r.sales_user_id IS NULL;
  UPDATE reminders r SET assign_user_id = u.user_id FROM identitas_usulan u
    WHERE u.tabel='reminders' AND u.kolom='assigned_to'
      AND r.assigned_to = u.nilai AND r.assign_user_id IS NULL;

  UPDATE project_requests p SET sales_user_id = u.user_id FROM identitas_usulan u
    WHERE u.tabel='project_requests' AND u.kolom='sales_name'
      AND p.sales_name = u.nilai AND p.sales_user_id IS NULL;
  UPDATE project_requests p SET assign_user_id = u.user_id FROM identitas_usulan u
    WHERE u.tabel='project_requests' AND u.kolom='assign_name'
      AND p.assign_name = u.nilai AND p.assign_user_id IS NULL;

  UPDATE form_reviews f SET sales_user_id = u.user_id FROM identitas_usulan u
    WHERE u.tabel='form_reviews' AND u.kolom='sales_name'
      AND f.sales_name = u.nilai AND f.sales_user_id IS NULL;
  UPDATE form_reviews f SET guest_user_id = u.user_id FROM identitas_usulan u
    WHERE u.tabel='form_reviews' AND u.kolom='guest_username'
      AND f.guest_username = u.nilai AND f.guest_user_id IS NULL;

  UPDATE progress_projects pp SET sales_user_id = u.user_id FROM identitas_usulan u
    WHERE u.tabel='progress_projects' AND u.kolom='sales_name'
      AND pp.sales_name = u.nilai AND pp.sales_user_id IS NULL;
  UPDATE progress_locations pl SET sales_user_id = u.user_id FROM identitas_usulan u
    WHERE u.tabel='progress_locations' AND u.kolom='sales_name'
      AND pl.sales_name = u.nilai AND pl.sales_user_id IS NULL;
  UPDATE progress_locations pl SET pic_user_id = u.user_id FROM identitas_usulan u
    WHERE u.tabel='progress_locations' AND u.kolom='pic'
      AND pl.pic = u.nilai AND pl.pic_user_id IS NULL;

  DROP TABLE IF EXISTS identitas_calon;
  DROP TABLE IF EXISTS identitas_sisa;
  DROP TABLE IF EXISTS identitas_usulan;
END $terapkan$;

SELECT tabel, kolom, terpetakan, belum_terpetakan,
       CASE WHEN terpetakan + belum_terpetakan = 0 THEN '-'
            ELSE round(100.0 * terpetakan / (terpetakan + belum_terpetakan)) || '%'
       END AS persen_terpetakan
FROM (
  SELECT 'tickets' AS tabel, 'sales_name' AS kolom,
         count(*) FILTER (WHERE sales_user_id IS NOT NULL) AS terpetakan,
         count(*) FILTER (WHERE sales_user_id IS NULL AND btrim(COALESCE(sales_name,'')) <> '') AS belum_terpetakan
  FROM tickets
  UNION ALL SELECT 'tickets', 'assign_name',
         count(*) FILTER (WHERE assign_user_id IS NOT NULL),
         count(*) FILTER (WHERE assign_user_id IS NULL AND btrim(COALESCE(assign_name,'')) <> '') FROM tickets
  UNION ALL SELECT 'reminders', 'sales_name',
         count(*) FILTER (WHERE sales_user_id IS NOT NULL),
         count(*) FILTER (WHERE sales_user_id IS NULL AND btrim(COALESCE(sales_name,'')) <> '') FROM reminders
  UNION ALL SELECT 'reminders', 'assigned_to',
         count(*) FILTER (WHERE assign_user_id IS NOT NULL),
         count(*) FILTER (WHERE assign_user_id IS NULL AND btrim(COALESCE(assigned_to,'')) <> '') FROM reminders
  UNION ALL SELECT 'project_requests', 'sales_name',
         count(*) FILTER (WHERE sales_user_id IS NOT NULL),
         count(*) FILTER (WHERE sales_user_id IS NULL AND btrim(COALESCE(sales_name,'')) <> '') FROM project_requests
  UNION ALL SELECT 'project_requests', 'assign_name',
         count(*) FILTER (WHERE assign_user_id IS NOT NULL),
         count(*) FILTER (WHERE assign_user_id IS NULL AND btrim(COALESCE(assign_name,'')) <> '') FROM project_requests
  UNION ALL SELECT 'form_reviews', 'sales_name',
         count(*) FILTER (WHERE sales_user_id IS NOT NULL),
         count(*) FILTER (WHERE sales_user_id IS NULL AND btrim(COALESCE(sales_name,'')) <> '') FROM form_reviews
  UNION ALL SELECT 'form_reviews', 'guest_username',
         count(*) FILTER (WHERE guest_user_id IS NOT NULL),
         count(*) FILTER (WHERE guest_user_id IS NULL AND btrim(COALESCE(guest_username,'')) <> '') FROM form_reviews
  UNION ALL SELECT 'progress_projects', 'sales_name',
         count(*) FILTER (WHERE sales_user_id IS NOT NULL),
         count(*) FILTER (WHERE sales_user_id IS NULL AND btrim(COALESCE(sales_name,'')) <> '') FROM progress_projects
  UNION ALL SELECT 'progress_locations', 'sales_name',
         count(*) FILTER (WHERE sales_user_id IS NOT NULL),
         count(*) FILTER (WHERE sales_user_id IS NULL AND btrim(COALESCE(sales_name,'')) <> '') FROM progress_locations
  UNION ALL SELECT 'progress_locations', 'pic',
         count(*) FILTER (WHERE pic_user_id IS NOT NULL),
         count(*) FILTER (WHERE pic_user_id IS NULL AND btrim(COALESCE(pic,'')) <> '') FROM progress_locations
) r
ORDER BY belum_terpetakan DESC, tabel, kolom;
