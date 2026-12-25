-- Incentive PTS: Full Access dari Kelola Akun berlaku pada modul ini.

CREATE OR REPLACE FUNCTION public.akses_insentif()
RETURNS text
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path TO 'public', 'pg_temp'
AS $$
  SELECT CASE
    WHEN jwt_claim('user_role') IN ('admin', 'superadmin') THEN 'penuh'
    WHEN jwt_claim('access_level') = 'full' THEN 'penuh'
    ELSE COALESCE((SELECT CASE
                WHEN u.incentive_akses IS NOT NULL THEN u.incentive_akses
                WHEN u.allow_incentive_input IS TRUE THEN 'input'
                ELSE 'lihat' END
         FROM public.users u WHERE u.id::text = jwt_claim('sub')), 'lihat')
  END;
$$;
