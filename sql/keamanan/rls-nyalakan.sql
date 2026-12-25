-- Function untuk menyalakan RLS per tabel. Menjalankan berkas ini tidak menyalakan RLS.
-- Syarat: rls-project-progress.sql, rls-lingkup-project.sql, dan /api/auth/db-token-check menjawab siap: true.
-- Nyalakan: SELECT nyalakan_rls('tickets');  Matikan: SELECT matikan_rls('tickets');  Status: SELECT * FROM keadaan_rls();

CREATE OR REPLACE FUNCTION boleh_lihat_baris(
  sales_uuid uuid, nama_sales text, divisi text, dibuat_oleh text
)
RETURNS boolean
LANGUAGE sql STABLE AS $$
  SELECT
    lingkup_semua()

    OR (sales_uuid IS NOT NULL AND sales_uuid = jwt_user_id())

    OR nama_sales  = jwt_full_name()
    OR dibuat_oleh = jwt_claim('username')
    OR (divisi IS NOT NULL AND divisi = ANY (lingkup_divisi()));
$$;

GRANT EXECUTE ON FUNCTION boleh_lihat_baris(uuid, text, text, text) TO anon, authenticated;

CREATE OR REPLACE FUNCTION buang_policy_lama(nama_tabel text)
RETURNS text
LANGUAGE plpgsql AS $fn$
DECLARE r record; dibuang text[] := ARRAY[]::text[];
BEGIN
  FOR r IN SELECT policyname FROM pg_policies
            WHERE schemaname = 'public' AND tablename = nama_tabel
  LOOP
    EXECUTE format('DROP POLICY %I ON %I', r.policyname, nama_tabel);
    dibuang := dibuang || r.policyname;
  END LOOP;
  RETURN CASE WHEN array_length(dibuang,1) IS NULL THEN 'tidak ada policy lama'
              ELSE 'policy lama dibuang: ' || array_to_string(dibuang, ', ') END;
END $fn$;

CREATE OR REPLACE FUNCTION syarat_tipe()
RETURNS TABLE (kolom text, tipe_sekarang text, tipe_diharapkan text, cocok boolean)
LANGUAGE sql STABLE AS $$
  SELECT h.k, COALESCE(c.data_type, '(kolomnya tidak ada)'), h.t,
         COALESCE(c.data_type, '') = h.t
  FROM (VALUES
    ('notifications.user_id',            'text'),
    ('project_requests.requester_id',    'text'),
    ('tickets.sales_user_id',            'uuid'),
    ('tickets.assign_user_id',           'uuid'),
    ('reminders.sales_user_id',          'uuid'),
    ('reminders.assign_user_id',         'uuid'),
    ('reminders.internal_sales_id',      'uuid'),
    ('reminders.internal_sales_id_2',    'uuid'),
    ('project_requests.sales_user_id',   'uuid'),
    ('project_requests.assign_user_id',  'uuid'),
    ('project_requests.internal_sales_id','uuid')
  ) AS h(k, t)
  LEFT JOIN information_schema.columns c
    ON c.table_schema = 'public'
   AND c.table_name  = split_part(h.k, '.', 1)
   AND c.column_name = split_part(h.k, '.', 2);
$$;

CREATE OR REPLACE FUNCTION syarat_siap()
RETURNS TABLE (fungsi text, ada boolean)
LANGUAGE sql STABLE AS $$
  SELECT f, EXISTS (SELECT 1 FROM pg_proc p JOIN pg_namespace n ON n.oid = p.pronamespace
                     WHERE n.nspname = 'public' AND p.proname = f)

  FROM unnest(ARRAY['jwt_claim','jwt_full_name','jwt_user_id',
                    'lingkup_semua','lingkup_divisi','boleh_lihat_baris']) AS f;
$$;

CREATE OR REPLACE FUNCTION nyalakan_rls(nama_tabel text)
RETURNS text
LANGUAGE plpgsql AS $fn$
DECLARE bekas text; kurang text;
BEGIN
  IF nama_tabel NOT IN ('notifications','tickets','reminders','project_requests') THEN
    RAISE EXCEPTION 'Tabel % tidak dikenal. Pilihannya: notifications, tickets, reminders, project_requests.', nama_tabel;
  END IF;

  SELECT string_agg(fungsi, ', ') INTO kurang FROM syarat_siap() WHERE NOT ada;
  IF kurang IS NOT NULL THEN
    RAISE EXCEPTION
      'Fondasi belum lengkap - fungsi ini belum ada: %. Jalankan '
      'sql/keamanan/rls-project-progress.sql lalu sql/keamanan/rls-lingkup-project.sql bagian 1, '
      'kemudian JALANKAN ULANG berkas ini. TIDAK ADA yang diubah.', kurang;
  END IF;

  SELECT string_agg(kolom || ' (' || tipe_sekarang || ', diharapkan ' || tipe_diharapkan || ')', '; ')
    INTO kurang FROM syarat_tipe() WHERE NOT cocok;
  IF kurang IS NOT NULL THEN
    RAISE EXCEPTION
      'Tipe kolom tidak sesuai yang diandaikan policy: %. Policy-nya perlu '
      'disesuaikan lebih dulu. TIDAK ADA yang diubah.', kurang;
  END IF;

  bekas := buang_policy_lama(nama_tabel);

  IF nama_tabel = 'notifications' THEN
    ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;

    CREATE POLICY nt_own ON notifications FOR ALL TO anon, authenticated
      USING (user_id = jwt_claim('sub') OR lingkup_semua())
      WITH CHECK (true);
    RETURN 'notifications: RLS menyala, nt_own dipasang. ' || bekas;

  ELSIF nama_tabel = 'tickets' THEN
    ALTER TABLE tickets ENABLE ROW LEVEL SECURITY;
    CREATE POLICY tk_select ON tickets FOR SELECT TO anon, authenticated
      USING (
        boleh_lihat_baris(sales_user_id, sales_name, sales_division, created_by)

        OR assign_user_id = jwt_user_id()
        OR assign_name    = jwt_full_name()
      );
    CREATE POLICY tk_insert ON tickets FOR INSERT TO anon, authenticated WITH CHECK (true);
    CREATE POLICY tk_update ON tickets FOR UPDATE TO anon, authenticated USING (true) WITH CHECK (true);
    CREATE POLICY tk_delete ON tickets FOR DELETE TO anon, authenticated USING (true);
    RETURN 'tickets: RLS menyala, tk_select menyaring baca, menulis masih terbuka. ' || bekas;

  ELSIF nama_tabel = 'reminders' THEN
    ALTER TABLE reminders ENABLE ROW LEVEL SECURITY;
    CREATE POLICY rm_select ON reminders FOR SELECT TO anon, authenticated
      USING (
        boleh_lihat_baris(sales_user_id, sales_name, sales_division, created_by)

        OR assign_user_id      = jwt_user_id()
        OR assigned_to         = jwt_claim('username')
        OR internal_sales_id   = jwt_user_id()
        OR internal_sales_id_2 = jwt_user_id()
      );
    CREATE POLICY rm_insert ON reminders FOR INSERT TO anon, authenticated WITH CHECK (true);
    CREATE POLICY rm_update ON reminders FOR UPDATE TO anon, authenticated USING (true) WITH CHECK (true);
    CREATE POLICY rm_delete ON reminders FOR DELETE TO anon, authenticated USING (true);
    RETURN 'reminders: RLS menyala, rm_select menyaring baca, menulis masih terbuka. ' || bekas;

  ELSIF nama_tabel = 'project_requests' THEN
    ALTER TABLE project_requests ENABLE ROW LEVEL SECURITY;

    CREATE POLICY pr_select ON project_requests FOR SELECT TO anon, authenticated
      USING (
        boleh_lihat_baris(sales_user_id, sales_name, sales_division, NULL)

        OR requester_id       = jwt_claim('sub')
        OR assign_user_id     = jwt_user_id()
        OR assign_name        = jwt_full_name()
        OR internal_sales_id  = jwt_user_id()
      );
    CREATE POLICY pr_insert ON project_requests FOR INSERT TO anon, authenticated WITH CHECK (true);
    CREATE POLICY pr_update ON project_requests FOR UPDATE TO anon, authenticated USING (true) WITH CHECK (true);
    CREATE POLICY pr_delete ON project_requests FOR DELETE TO anon, authenticated USING (true);
    RETURN 'project_requests: RLS menyala, pr_select menyaring baca, menulis masih terbuka. ' || bekas;

  END IF;
END $fn$;

CREATE OR REPLACE FUNCTION matikan_rls(nama_tabel text)
RETURNS text
LANGUAGE plpgsql AS $fn$
BEGIN
  IF nama_tabel NOT IN ('notifications','tickets','reminders','project_requests') THEN
    RAISE EXCEPTION 'Tabel % tidak dikenal.', nama_tabel;
  END IF;

  EXECUTE format('ALTER TABLE %I DISABLE ROW LEVEL SECURITY', nama_tabel);
  RETURN nama_tabel || ': RLS dimatikan. Policy-nya tetap tersimpan, siap dinyalakan lagi.';
END $fn$;

CREATE OR REPLACE FUNCTION keadaan_rls()
RETURNS TABLE (tabel text, rls_menyala boolean, jumlah_policy bigint, policy_terpasang text)
LANGUAGE sql STABLE AS $$
  SELECT c.relname::text,
         c.relrowsecurity,
         count(p.polname),
         COALESCE(string_agg(p.polname::text, ', ' ORDER BY p.polname), '-')
  FROM pg_class c
  LEFT JOIN pg_policy p ON p.polrelid = c.oid
  WHERE c.relname IN ('notifications','tickets','reminders','project_requests')
  GROUP BY c.relname, c.relrowsecurity
  ORDER BY c.relrowsecurity, c.relname;
$$;

SELECT 'fondasi: ' || fungsi AS tabel,
       ada AS rls_menyala,
       NULL::bigint AS jumlah_policy,
       CASE WHEN ada THEN 'siap' ELSE 'BELUM ADA - jalankan berkas fondasinya dulu' END AS policy_terpasang
FROM syarat_siap()
UNION ALL
SELECT tabel, rls_menyala, jumlah_policy, policy_terpasang FROM keadaan_rls();
