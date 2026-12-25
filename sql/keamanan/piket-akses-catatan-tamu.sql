-- Piket Showroom: hak melihat catatan tamu.

ALTER TABLE public.users
  ADD COLUMN IF NOT EXISTS piket_akses text;

DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'users_piket_akses_check') THEN
    ALTER TABLE public.users
      ADD CONSTRAINT users_piket_akses_check
      CHECK (piket_akses IS NULL OR piket_akses IN ('lingkup', 'semua'));
  END IF;
END $$;

COMMENT ON COLUMN public.users.piket_akses IS
  'Lingkup catatan tamu Piket Showroom: lingkup (bawaan, hanya miliknya/divisinya) | semua (resepsionis/front desk). Tidak memberi hak menyunting.';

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
    NEW.piket_akses           := NULL;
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
    NEW.piket_akses           := OLD.piket_akses;
    RETURN NEW;
  END IF;

  RETURN NEW;
END $function$;
