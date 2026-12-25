-- Penulis Tech Note tidak dapat mengubah status review miliknya sendiri.

CREATE OR REPLACE FUNCTION public.guard_tech_notes_review_columns()
RETURNS trigger
LANGUAGE plpgsql
SET search_path TO 'public', 'pg_temp'
AS $$
BEGIN
  IF current_user NOT IN ('anon', 'authenticated') THEN
    RETURN NEW;
  END IF;

  IF admin_atau_full_access() OR jwt_claim('user_role'::text) = 'supervisor' THEN
    RETURN NEW;
  END IF;

  NEW.reviewed_by      := OLD.reviewed_by;
  NEW.reviewed_by_name := OLD.reviewed_by_name;
  NEW.review_note      := OLD.review_note;
  NEW.reviewed_at      := OLD.reviewed_at;

  IF NOT (OLD.status IN ('revision', 'rejected') AND NEW.status = 'pending') THEN
    NEW.status := OLD.status;
  END IF;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_guard_tech_notes_review ON public.tech_notes;
CREATE TRIGGER trg_guard_tech_notes_review
BEFORE UPDATE ON public.tech_notes
FOR EACH ROW
EXECUTE FUNCTION public.guard_tech_notes_review_columns();
