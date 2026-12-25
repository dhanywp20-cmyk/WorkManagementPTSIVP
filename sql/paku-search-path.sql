-- search_path tetap untuk seluruh function.

DO $$
DECLARE r record; n int := 0;
BEGIN
  FOR r IN
    SELECT p.oid::regprocedure AS sig
    FROM pg_proc p
    JOIN pg_namespace ns ON ns.oid = p.pronamespace
    WHERE ns.nspname = 'public'
      AND p.prokind = 'f'
      AND NOT EXISTS (
        SELECT 1 FROM unnest(COALESCE(p.proconfig, ARRAY[]::text[])) c
        WHERE c LIKE 'search_path=%'
      )
  LOOP
    BEGIN
      EXECUTE format('ALTER FUNCTION %s SET search_path = public, pg_temp', r.sig);
      n := n + 1;
    EXCEPTION WHEN OTHERS THEN

      RAISE NOTICE 'lewati %: %', r.sig, SQLERRM;
    END;
  END LOOP;
  RAISE NOTICE '% fungsi dipaku search_path-nya', n;
END $$;

SELECT count(*) FILTER (WHERE NOT ada) AS masih_bisa_diubah,
       count(*) FILTER (WHERE ada)     AS sudah_dipaku
FROM (
  SELECT EXISTS (SELECT 1 FROM unnest(COALESCE(p.proconfig, ARRAY[]::text[])) c
                  WHERE c LIKE 'search_path=%') AS ada
  FROM pg_proc p JOIN pg_namespace ns ON ns.oid = p.pronamespace
  WHERE ns.nspname = 'public' AND p.prokind = 'f'
) x;
