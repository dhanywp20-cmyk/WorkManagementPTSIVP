-- Persetujuan dua Sales Internal untuk brand BOTH dicatat secara atomik.

CREATE OR REPLACE FUNCTION public.fix_race_internal_review_both_approved()
RETURNS trigger
LANGUAGE plpgsql
SET search_path TO 'public', 'pg_temp'
AS $$
BEGIN
  IF OLD.routing_status = 'internal_review'
     AND NEW.routing_status = 'internal_review'
     AND NEW.internal_sales_id_2 IS NOT NULL
     AND NEW.internal_approved_at IS NOT NULL
     AND NEW.internal_approved_at_2 IS NOT NULL THEN
    NEW.routing_status := 'admin_review';
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_fix_race_internal_review ON public.project_requests;
CREATE TRIGGER trg_fix_race_internal_review
BEFORE UPDATE ON public.project_requests
FOR EACH ROW
EXECUTE FUNCTION public.fix_race_internal_review_both_approved();
