-- Pembagian insentif per orang tertutup dari anon key.

ALTER TABLE incentive_splits ENABLE ROW LEVEL SECURITY;
ALTER TABLE incentive_splits FORCE ROW LEVEL SECURITY;

DO $$
DECLARE pol RECORD;
BEGIN
  FOR pol IN SELECT policyname FROM pg_policies
             WHERE schemaname='public' AND tablename='incentive_splits'
  LOOP
    EXECUTE format('DROP POLICY IF EXISTS %I ON public.incentive_splits', pol.policyname);
  END LOOP;
END $$;

CREATE POLICY "anon_insert_only" ON incentive_splits
  FOR INSERT TO anon WITH CHECK (true);

SELECT c.relname AS tabel, c.relrowsecurity AS rls_enabled,
  (SELECT string_agg(p.cmd, ',') FROM pg_policies p
   WHERE p.schemaname='public' AND p.tablename='incentive_splits') AS policy_cmds
FROM pg_class c JOIN pg_namespace n ON n.oid=c.relnamespace
WHERE n.nspname='public' AND c.relname='incentive_splits';
