-- Penutupan tabel kredensial dan sesi dari anon key.
-- Syarat, berurutan:
--   1. SUPABASE_SERVICE_ROLE_KEY terpasang di environment aplikasi (server, tanpa prefix NEXT_PUBLIC_).
--   2. Aplikasi sudah di-deploy ulang.
--   3. Login, logout, lupa password, ganti password, registrasi, dan tambah akun sudah diuji.
-- Tanpa syarat tersebut seluruh login gagal. Pembatalan: unlock-credentials-rls.sql.

DO $$
DECLARE
  pol  RECORD;
  tbl  TEXT;
  tables TEXT[] := ARRAY['user_credentials','user_sessions','login_attempts','password_reset_otps'];
BEGIN
  FOREACH tbl IN ARRAY tables
  LOOP
    IF EXISTS (SELECT 1 FROM information_schema.tables
               WHERE table_schema='public' AND table_name=tbl) THEN

      FOR pol IN
        SELECT policyname FROM pg_policies
        WHERE schemaname='public' AND tablename=tbl
      LOOP
        EXECUTE format('DROP POLICY IF EXISTS %I ON public.%I', pol.policyname, tbl);
      END LOOP;

      EXECUTE format('ALTER TABLE public.%I ENABLE ROW LEVEL SECURITY', tbl);
      EXECUTE format('ALTER TABLE public.%I FORCE ROW LEVEL SECURITY', tbl);
    END IF;
  END LOOP;
END $$;

SELECT c.relname AS tabel,
       c.relrowsecurity AS rls_enabled,
       COALESCE((SELECT count(*) FROM pg_policies p
                 WHERE p.schemaname='public' AND p.tablename=c.relname), 0) AS jumlah_policy
FROM pg_class c
JOIN pg_namespace n ON n.oid = c.relnamespace
WHERE n.nspname='public'
  AND c.relname IN ('user_credentials','user_sessions','login_attempts','password_reset_otps')
ORDER BY c.relname;
