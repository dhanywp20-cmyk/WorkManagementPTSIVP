-- Piket Showroom: seluruh pemilik menu dapat melihat catatan.

CREATE OR REPLACE FUNCTION public.piket_akses_semua()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path TO 'public', 'pg_temp'
AS $$
  SELECT jwt_claim('sub') <> '' AND (
    public.lingkup_semua() OR COALESCE(
      (SELECT u.piket_akses IS DISTINCT FROM 'lingkup' FROM public.users u WHERE u.id::text = jwt_claim('sub')),
      false
    )
  );
$$;
