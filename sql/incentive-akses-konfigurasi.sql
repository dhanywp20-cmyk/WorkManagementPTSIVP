-- Incentive PTS: tingkat akses disimpan sebagai data.

ALTER TABLE public.users
  ADD COLUMN IF NOT EXISTS incentive_akses text;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'users_incentive_akses_check'
  ) THEN
    ALTER TABLE public.users
      ADD CONSTRAINT users_incentive_akses_check
      CHECK (incentive_akses IS NULL OR incentive_akses IN ('penuh', 'input', 'lihat'));
  END IF;
END $$;

COMMENT ON COLUMN public.users.incentive_akses IS
  'Tingkat akses modul Incentive PTS: penuh | input | lihat. NULL = ikut kolom lama allow_incentive_input (input bila true, selain itu lihat).';

UPDATE public.users
   SET incentive_akses = 'input'
 WHERE incentive_akses IS NULL
   AND allow_incentive_input IS TRUE;

CREATE OR REPLACE FUNCTION public.akses_insentif()
RETURNS text
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path TO 'public', 'pg_temp'
AS $$
  SELECT CASE
    WHEN jwt_claim('user_role') IN ('admin', 'superadmin') THEN 'penuh'
    ELSE COALESCE(
      (SELECT CASE
                WHEN u.incentive_akses IS NOT NULL THEN u.incentive_akses
                WHEN u.allow_incentive_input IS TRUE THEN 'input'
                ELSE 'lihat'
              END
         FROM public.users u
        WHERE u.id::text = jwt_claim('sub')),
      'lihat')
  END;
$$;

CREATE OR REPLACE FUNCTION public.akses_insentif_penuh()
RETURNS boolean LANGUAGE sql STABLE SET search_path TO 'public', 'pg_temp'
AS $$ SELECT public.akses_insentif() = 'penuh'; $$;

CREATE OR REPLACE FUNCTION public.akses_insentif_input()
RETURNS boolean LANGUAGE sql STABLE SET search_path TO 'public', 'pg_temp'
AS $$ SELECT public.akses_insentif() IN ('penuh', 'input'); $$;

DROP POLICY IF EXISTS iss_tulis ON public.incentive_scheme_settings;
CREATE POLICY iss_tulis ON public.incentive_scheme_settings
  FOR ALL TO anon, authenticated
  USING (public.akses_insentif_penuh())
  WITH CHECK (public.akses_insentif_penuh());

DROP POLICY IF EXISTS it_tambah ON public.incentive_tranches;
CREATE POLICY it_tambah ON public.incentive_tranches
  FOR INSERT TO anon, authenticated
  WITH CHECK (public.akses_insentif_input());

DROP POLICY IF EXISTS it_ubah ON public.incentive_tranches;
CREATE POLICY it_ubah ON public.incentive_tranches
  FOR UPDATE TO anon, authenticated
  USING (public.akses_insentif_input())
  WITH CHECK (public.akses_insentif_input());

DROP POLICY IF EXISTS it_hapus ON public.incentive_tranches;
CREATE POLICY it_hapus ON public.incentive_tranches
  FOR DELETE TO anon, authenticated
  USING (public.akses_insentif_penuh());

CREATE OR REPLACE FUNCTION public.guard_users_privileged_columns()
RETURNS trigger LANGUAGE plpgsql SET search_path TO 'public', 'pg_temp'
AS $function$
BEGIN
  IF current_user NOT IN ('anon', 'authenticated') THEN
    RETURN NEW;
  END IF;

  IF TG_OP = 'INSERT' THEN
    NEW.role                  := 'guest';
    NEW.team_type             := 'Pending Approval';
    NEW.allow_incentive_input := COALESCE(NEW.allow_incentive_input, FALSE) AND FALSE;
    NEW.access_level          := 'guest';
    NEW.incentive_akses       := NULL;
    NEW.incentive_brand_scope := NULL;
    RETURN NEW;
  END IF;

  IF TG_OP = 'UPDATE' THEN
    NEW.role                  := OLD.role;
    NEW.team_type             := OLD.team_type;
    NEW.allow_incentive_input := OLD.allow_incentive_input;
    NEW.allowed_menus         := OLD.allowed_menus;
    NEW.access_level          := OLD.access_level;
    NEW.incentive_akses       := OLD.incentive_akses;
    NEW.incentive_brand_scope := OLD.incentive_brand_scope;
    RETURN NEW;
  END IF;

  RETURN NEW;
END $function$;

UPDATE public.users
   SET incentive_akses = 'penuh'
 WHERE role = 'team'
   AND team_type = 'Team PTS IVP'
   AND jabatan = 'Manager';

UPDATE public.users
   SET allow_incentive_input = TRUE
 WHERE incentive_akses IN ('penuh', 'input')
   AND allow_incentive_input IS DISTINCT FROM TRUE;
