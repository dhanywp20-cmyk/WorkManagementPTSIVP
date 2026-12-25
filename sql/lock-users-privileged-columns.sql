-- Kolom hak akses pada tabel users tidak dapat diubah dengan anon key.

CREATE OR REPLACE FUNCTION guard_users_privileged_columns()
RETURNS TRIGGER LANGUAGE plpgsql AS $$
BEGIN

  IF current_user NOT IN ('anon', 'authenticated') THEN
    RETURN NEW;
  END IF;

  IF TG_OP = 'INSERT' THEN

    NEW.role                 := 'guest';
    NEW.team_type            := 'Pending Approval';
    NEW.allow_incentive_input := COALESCE(NEW.allow_incentive_input, FALSE) AND FALSE;
    RETURN NEW;
  END IF;

  IF TG_OP = 'UPDATE' THEN

    NEW.role                  := OLD.role;
    NEW.team_type             := OLD.team_type;
    NEW.allow_incentive_input := OLD.allow_incentive_input;
    NEW.allowed_menus         := OLD.allowed_menus;
    RETURN NEW;
  END IF;

  RETURN NEW;
END $$;

DROP TRIGGER IF EXISTS trg_guard_users_privileged ON users;
CREATE TRIGGER trg_guard_users_privileged
  BEFORE INSERT OR UPDATE ON users
  FOR EACH ROW EXECUTE FUNCTION guard_users_privileged_columns();

SELECT tgname, tgenabled FROM pg_trigger WHERE tgname = 'trg_guard_users_privileged';
