-- Pengaturan merek: penulisan app_settings dibatasi dan bucket merek-files dibuat.
-- Syarat: rls-lingkup-project.sql.
-- Kunci: SELECT kunci_app_settings();  Buka: SELECT buka_app_settings();  Status: SELECT * FROM keadaan_app_settings();

CREATE OR REPLACE FUNCTION kunci_rahasia(k text)
RETURNS boolean
LANGUAGE sql IMMUTABLE AS $$
  SELECT k ~* '(token|secret|api_?key|password|credential)';
$$;

GRANT EXECUTE ON FUNCTION kunci_rahasia(text) TO anon, authenticated;

CREATE OR REPLACE FUNCTION boleh_tulis_pengaturan()
RETURNS boolean
LANGUAGE sql STABLE AS $$
  SELECT lingkup_semua();
$$;

GRANT EXECUTE ON FUNCTION boleh_tulis_pengaturan() TO anon, authenticated;

CREATE OR REPLACE FUNCTION kunci_app_settings()
RETURNS text
LANGUAGE plpgsql AS $$
DECLARE
  p record;
  dibuang text[] := ARRAY[]::text[];
BEGIN
  IF to_regclass('public.app_settings') IS NULL THEN
    RETURN 'app_settings tidak ada - tidak ada yang dikerjakan.';
  END IF;

  FOR p IN SELECT policyname FROM pg_policies
           WHERE schemaname = 'public' AND tablename = 'app_settings'
  LOOP
    EXECUTE format('DROP POLICY %I ON public.app_settings', p.policyname);
    dibuang := dibuang || p.policyname;
  END LOOP;

  ALTER TABLE public.app_settings ENABLE ROW LEVEL SECURITY;

  CREATE POLICY as_baca ON public.app_settings
    FOR SELECT TO anon, authenticated
    USING (NOT kunci_rahasia(key));

  CREATE POLICY as_insert ON public.app_settings
    FOR INSERT TO anon, authenticated WITH CHECK (boleh_tulis_pengaturan());
  CREATE POLICY as_update ON public.app_settings
    FOR UPDATE TO anon, authenticated
    USING (boleh_tulis_pengaturan()) WITH CHECK (boleh_tulis_pengaturan());
  CREATE POLICY as_delete ON public.app_settings
    FOR DELETE TO anon, authenticated USING (boleh_tulis_pengaturan());

  RETURN format(
    'app_settings terkunci. Policy lama dibuang: %s. Baca tetap terbuka, tulis butuh admin/superadmin/team.',
    CASE WHEN array_length(dibuang, 1) IS NULL THEN '(tidak ada)'
         ELSE array_to_string(dibuang, ', ') END);
END;
$$;

CREATE OR REPLACE FUNCTION buka_app_settings()
RETURNS text
LANGUAGE plpgsql AS $$
BEGIN
  IF to_regclass('public.app_settings') IS NULL THEN
    RETURN 'app_settings tidak ada.';
  END IF;
  ALTER TABLE public.app_settings DISABLE ROW LEVEL SECURITY;
  RETURN 'RLS app_settings DIMATIKAN. Policy-nya dibiarkan - menyalakan lagi cukup SELECT kunci_app_settings().';
END;
$$;

CREATE OR REPLACE FUNCTION keadaan_app_settings()
RETURNS TABLE(policy text, perintah text, syarat_baca text, syarat_tulis text)
LANGUAGE sql STABLE AS $$
  SELECT policyname::text, cmd::text, coalesce(qual, '-'), coalesce(with_check, '-')
  FROM pg_policies
  WHERE schemaname = 'public' AND tablename = 'app_settings'
  ORDER BY cmd, policyname;
$$;

CREATE OR REPLACE FUNCTION isi_pengaturan_merek()
RETURNS TABLE(kunci text, isi text)
LANGUAGE sql STABLE AS $$
  SELECT key::text, coalesce(value::text, '(kosong)')
  FROM public.app_settings
  WHERE key IN ('merek', 'sales_divisions')
  ORDER BY key;
$$;

INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'merek-files', 'merek-files', true,
  8 * 1024 * 1024,
  ARRAY['image/png', 'image/jpeg', 'image/webp', 'image/svg+xml', 'image/gif']
)
ON CONFLICT (id) DO UPDATE
  SET public             = EXCLUDED.public,
      file_size_limit    = EXCLUDED.file_size_limit,
      allowed_mime_types = EXCLUDED.allowed_mime_types;

DROP POLICY IF EXISTS merek_baca   ON storage.objects;
DROP POLICY IF EXISTS merek_tulis  ON storage.objects;
DROP POLICY IF EXISTS merek_ganti  ON storage.objects;
DROP POLICY IF EXISTS merek_hapus  ON storage.objects;

CREATE POLICY merek_baca ON storage.objects
  FOR SELECT TO anon, authenticated
  USING (bucket_id = 'merek-files');

CREATE POLICY merek_tulis ON storage.objects
  FOR INSERT TO anon, authenticated
  WITH CHECK (bucket_id = 'merek-files' AND boleh_tulis_pengaturan());

CREATE POLICY merek_ganti ON storage.objects
  FOR UPDATE TO anon, authenticated
  USING (bucket_id = 'merek-files' AND boleh_tulis_pengaturan())
  WITH CHECK (bucket_id = 'merek-files' AND boleh_tulis_pengaturan());

CREATE POLICY merek_hapus ON storage.objects
  FOR DELETE TO anon, authenticated
  USING (bucket_id = 'merek-files' AND boleh_tulis_pengaturan());

CREATE OR REPLACE FUNCTION tolak_rahasia_di_pengaturan()
RETURNS trigger
LANGUAGE plpgsql AS $$
BEGIN
  IF kunci_rahasia(NEW.key) THEN
    RAISE EXCEPTION
      'app_settings bukan tempat menyimpan rahasia. Kunci "%" ditolak. Simpan token/secret sebagai environment variable Edge Function atau Vercel.',
      NEW.key
      USING ERRCODE = 'check_violation';
  END IF;
  RETURN NEW;
END $$;

DROP TRIGGER IF EXISTS trg_tolak_rahasia_pengaturan ON public.app_settings;
CREATE TRIGGER trg_tolak_rahasia_pengaturan
  BEFORE INSERT OR UPDATE ON public.app_settings
  FOR EACH ROW EXECUTE FUNCTION tolak_rahasia_di_pengaturan();
