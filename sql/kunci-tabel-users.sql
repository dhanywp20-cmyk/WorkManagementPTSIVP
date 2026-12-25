-- Tabel users tertutup bagi pengunjung yang belum login.

ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Enable all for users" ON public.users;
DROP POLICY IF EXISTS users_baca   ON public.users;
DROP POLICY IF EXISTS users_daftar ON public.users;
DROP POLICY IF EXISTS users_ubah   ON public.users;
DROP POLICY IF EXISTS users_hapus  ON public.users;

CREATE POLICY users_baca ON public.users
  FOR SELECT TO anon, authenticated
  USING (jwt_claim('sub') <> '');

CREATE POLICY users_ubah ON public.users
  FOR UPDATE TO anon, authenticated
  USING (id::text = jwt_claim('sub') OR lingkup_semua())
  WITH CHECK (id::text = jwt_claim('sub') OR lingkup_semua());

CREATE POLICY users_hapus ON public.users
  FOR DELETE TO anon, authenticated
  USING (jwt_claim('user_role') IN ('admin','superadmin'));

CREATE POLICY users_daftar ON public.users
  FOR INSERT TO anon, authenticated WITH CHECK (true);
