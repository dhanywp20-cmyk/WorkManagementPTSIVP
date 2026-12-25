-- Piket Showroom: piket_akses berlaku pada RLS.

CREATE OR REPLACE FUNCTION public.piket_akses_semua()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path TO 'public', 'pg_temp'
AS $$
  SELECT public.lingkup_semua() OR COALESCE(
    (SELECT u.piket_akses = 'semua' FROM public.users u WHERE u.id::text = jwt_claim('sub')),
    false
  );
$$;

DROP POLICY IF EXISTS ptd_baca ON public.piket_tamu_detail;
CREATE POLICY ptd_baca ON public.piket_tamu_detail
  FOR SELECT TO anon, authenticated
  USING (
    (jwt_claim('sub') <> '' AND (boleh_lihat_project(nama_sales, sales_division) OR lingkup_semua()))
    OR public.piket_akses_semua()
  );
