-- Trigger pelindung kolom lingkup dan hak akses pada tabel users.

CREATE OR REPLACE FUNCTION public.guard_users_privileged_columns()
 RETURNS trigger
 LANGUAGE plpgsql
 SET search_path TO 'public', 'pg_temp'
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
    NEW.telegram_chat_id      := NULL;
    NEW.bisa_ditugaskan       := TRUE;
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
    NEW.telegram_chat_id      := OLD.telegram_chat_id;
    NEW.bisa_ditugaskan       := OLD.bisa_ditugaskan;

    NEW.username  := OLD.username;
    NEW.full_name := OLD.full_name;
    NEW.jabatan   := OLD.jabatan;

    NEW.sales_division    := OLD.sales_division;
    NEW.divisi            := OLD.divisi;
    NEW.pts_type          := OLD.pts_type;
    NEW.is_internal_sales := OLD.is_internal_sales;

    IF NOT public.admin_atau_full_access() THEN
      NEW.atasan_id   := OLD.atasan_id;
      NEW.kpi_enabled := OLD.kpi_enabled;
    END IF;

    RETURN NEW;
  END IF;

  RETURN NEW;
END $function$;
