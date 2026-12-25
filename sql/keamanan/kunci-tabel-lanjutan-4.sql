-- Penguncian tabel operasional, bagian 4.

DO $$
DECLARE tbl text;
BEGIN
  FOREACH tbl IN ARRAY ARRAY['identitas_calon','identitas_sisa','identitas_usulan','sql_diterapkan'] LOOP
    IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema='public' AND table_name=tbl) THEN
      EXECUTE format('ALTER TABLE %I ENABLE ROW LEVEL SECURITY', tbl);
      PERFORM buang_policy_lama(tbl);
    END IF;
  END LOOP;
END $$;

ALTER TABLE movement_logs ENABLE ROW LEVEL SECURITY;
SELECT buang_policy_lama('movement_logs');
CREATE POLICY ml_baca   ON movement_logs FOR SELECT TO anon, authenticated USING (jwt_claim('sub') <> '');
CREATE POLICY ml_tambah ON movement_logs FOR INSERT TO anon, authenticated WITH CHECK (jwt_claim('sub') <> '');
CREATE POLICY ml_ubah   ON movement_logs FOR UPDATE TO anon, authenticated
  USING (lingkup_semua()) WITH CHECK (lingkup_semua());
CREATE POLICY ml_hapus  ON movement_logs FOR DELETE TO anon, authenticated
  USING (lingkup_semua());

DROP POLICY IF EXISTS al_baca ON activity_logs;
CREATE POLICY al_baca ON activity_logs FOR SELECT TO anon, authenticated
  USING (jwt_claim('sub') <> '');

DROP POLICY IF EXISTS audit_trail_baca ON audit_trail;
CREATE POLICY audit_trail_baca ON audit_trail FOR SELECT TO anon, authenticated
  USING (jwt_claim('sub') <> '');

DROP POLICY IF EXISTS iss_baca ON incentive_scheme_settings;
CREATE POLICY iss_baca ON incentive_scheme_settings FOR SELECT TO anon, authenticated
  USING (jwt_claim('sub') <> '');

ALTER TABLE picket_holidays ENABLE ROW LEVEL SECURITY;
SELECT buang_policy_lama('picket_holidays');
CREATE POLICY ph_baca  ON picket_holidays FOR SELECT TO anon, authenticated USING (jwt_claim('sub') <> '');
CREATE POLICY ph_tulis ON picket_holidays FOR ALL TO anon, authenticated
  USING (lingkup_semua()) WITH CHECK (lingkup_semua());

SELECT
  count(*)                                                           AS total_tabel,
  count(*) FILTER (WHERE NOT c.relrowsecurity)                       AS rls_mati,
  count(*) FILTER (WHERE c.relrowsecurity AND jml = 0)               AS tertutup_total,
  count(*) FILTER (WHERE c.relrowsecurity AND jml > 0 AND polos = 0) AS tersaring_penuh,
  count(*) FILTER (WHERE c.relrowsecurity AND polos > 0)             AS sisa_tulis_terbuka,
  count(*) FILTER (WHERE c.relrowsecurity AND EXISTS (
      SELECT 1 FROM pg_policies q WHERE q.schemaname='public' AND q.tablename=c.relname
        AND q.cmd='SELECT' AND COALESCE(q.qual,'true')='true'))      AS baca_masih_terbuka
FROM pg_class c
JOIN pg_namespace n ON n.oid=c.relnamespace
LEFT JOIN LATERAL (
  SELECT count(*) AS jml,
         count(*) FILTER (WHERE COALESCE(qual,'true')='true' AND COALESCE(with_check,'true')='true') AS polos
  FROM pg_policies WHERE schemaname='public' AND tablename=c.relname
) p ON true
WHERE n.nspname='public' AND c.relkind='r';
