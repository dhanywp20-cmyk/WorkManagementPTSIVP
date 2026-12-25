-- Tabel rahasia integrasi yang tidak dapat dibaca dari browser.

CREATE TABLE IF NOT EXISTS rahasia_integrasi (
  kunci            text PRIMARY KEY,
  nilai            text NOT NULL,
  diperbarui_pada  timestamptz NOT NULL DEFAULT now(),
  diperbarui_oleh  text
);

COMMENT ON TABLE rahasia_integrasi IS
  'Token & kredensial integrasi. TIDAK punya policy - hanya service_role lewat route server yang boleh menyentuhnya. Jangan pernah menambahkan policy untuk anon di sini.';

ALTER TABLE rahasia_integrasi ENABLE ROW LEVEL SECURITY;

DO $$
DECLARE r record;
BEGIN
  FOR r IN SELECT policyname FROM pg_policies
            WHERE schemaname = 'public' AND tablename = 'rahasia_integrasi'
  LOOP
    EXECUTE format('DROP POLICY %I ON rahasia_integrasi', r.policyname);
    RAISE NOTICE 'policy dibuang: %', r.policyname;
  END LOOP;
END $$;

REVOKE ALL ON rahasia_integrasi FROM anon, authenticated;

SELECT c.relname AS tabel,
       c.relrowsecurity AS rls_aktif,
       (SELECT count(*) FROM pg_policies p
         WHERE p.schemaname = 'public' AND p.tablename = c.relname) AS jumlah_policy,
       has_table_privilege('anon', c.oid, 'SELECT') AS anon_boleh_select
FROM pg_class c
WHERE c.relnamespace = 'public'::regnamespace
  AND c.relname = 'rahasia_integrasi';
