-- Incentive PTS: hak akses insentif berlaku pada RLS reminders.

CREATE OR REPLACE FUNCTION public.kategori_insentif_db()
RETURNS text[]
LANGUAGE sql
STABLE
SET search_path TO 'public', 'pg_temp'
AS $$
  SELECT COALESCE(
    (SELECT ARRAY(SELECT jsonb_array_elements_text(scheme->'kategoriProyek'))
       FROM public.incentive_scheme_settings
      ORDER BY updated_at DESC LIMIT 1),
    ARRAY['Konfigurasi', 'Konfigurasi & Training', 'Training']
  );
$$;

DROP POLICY IF EXISTS rm_select ON public.reminders;
CREATE POLICY rm_select ON public.reminders
  FOR SELECT TO anon, authenticated
  USING (
    boleh_lihat_baris(sales_user_id, sales_name, sales_division, created_by)
    OR (assign_user_id = jwt_user_id())
    OR (assigned_to = jwt_claim('username'))
    OR (internal_sales_id = jwt_user_id())
    OR (internal_sales_id_2 = jwt_user_id())

    OR (public.akses_insentif() IN ('input', 'penuh') AND category = ANY (public.kategori_insentif_db()))
  );
