-- Summary Project: jadwal multi-hari dihitung 1, bukan per hari (2026-12-11).
--
-- Request Schedule multi-hari disimpan sebagai beberapa baris reminders dengan
-- batch_id yang sama (1 baris per hari, supaya notifikasi tetap per hari).
-- Menu Schedule menampilkannya sebagai 1 jadwal, tetapi v_project_summary
-- menghitung count(*) per baris: jadwal 8 hari terbaca "8 Schedule".
-- Sekarang dihitung per batch: count(distinct coalesce(batch_id, id)).
-- Kolom lain tidak berubah; total_activity ikut memakai hitungan baru.

create or replace view public.v_project_summary
with (security_invoker = true) as
 SELECT p.id AS project_id,
    p.code,
    p.name,
    p.customer,
    p.location,
    p.sales_name,
    p.sales_division,
    p.status,
    p.created_at,
    COALESCE(s.n, 0::bigint) AS schedule_count,
    COALESCE(t.n, 0::bigint) AS ticket_count,
    COALESCE(d.n, 0::bigint) AS design_count,
    COALESCE(f.n, 0::bigint) AS review_count,
    COALESCE(s.n, 0::bigint) + COALESCE(t.n, 0::bigint) + COALESCE(d.n, 0::bigint) + COALESCE(f.n, 0::bigint) AS total_activity,
    GREATEST(s.last_at, t.last_at, d.last_at, f.last_at) AS last_activity
   FROM projects p
     LEFT JOIN ( SELECT l.project_id,
            count(DISTINCT COALESCE(r.batch_id, r.id)) AS n,
            max(r.due_date) AS last_at
           FROM project_source_links l
             JOIN reminders r ON r.id = l.source_record_id
          WHERE l.source_module = 'reminders'::text AND COALESCE(r.is_deleted, false) = false
          GROUP BY l.project_id) s ON s.project_id = p.id
     LEFT JOIN ( SELECT l.project_id,
            count(*) AS n,
            max(t2.date) AS last_at
           FROM project_source_links l
             JOIN tickets t2 ON t2.id = l.source_record_id
          WHERE l.source_module = 'tickets'::text AND COALESCE(t2.is_deleted, false) = false
          GROUP BY l.project_id) t ON t.project_id = p.id
     LEFT JOIN ( SELECT l.project_id,
            count(*) AS n,
            max(d2.created_at::date) AS last_at
           FROM project_source_links l
             JOIN project_requests d2 ON d2.id = l.source_record_id
          WHERE l.source_module = 'project_requests'::text AND COALESCE(d2.is_deleted, false) = false
          GROUP BY l.project_id) d ON d.project_id = p.id
     LEFT JOIN ( SELECT x.project_id,
            count(DISTINCT x.review_id) AS n,
            max(x.tgl) AS last_at
           FROM ( SELECT l.project_id,
                    f2.id AS review_id,
                    f2.created_at::date AS tgl
                   FROM project_source_links l
                     JOIN reminders r ON r.id = l.source_record_id AND COALESCE(r.is_deleted, false) = false
                     JOIN form_reviews f2 ON f2.reminder_id = r.id
                  WHERE l.source_module = 'reminders'::text AND l.project_id IS NOT NULL
                UNION ALL
                 SELECT l.project_id,
                    f2.id,
                    f2.created_at::date AS created_at
                   FROM project_source_links l
                     JOIN form_reviews f2 ON f2.id = l.source_record_id
                  WHERE l.source_module = 'form_reviews'::text AND l.project_id IS NOT NULL) x
          GROUP BY x.project_id) f ON f.project_id = p.id;
