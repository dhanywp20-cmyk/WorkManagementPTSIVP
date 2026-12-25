-- Piket Showroom: hak mengisi dan mengubah per akun.

ALTER TABLE public.users
  ADD COLUMN IF NOT EXISTS piket_ubah boolean NOT NULL DEFAULT false;

COMMENT ON COLUMN public.users.piket_ubah IS
  'Piket Showroom: true = akun non-PTS boleh mengisi & menyunting kegiatan (bawaan false = lihat & export saja). Tim PTS selalu boleh. Dibekukan trigger; hanya Admin Panel (service-role) yang mengubah.';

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
    NEW.piket_ubah            := FALSE;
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
    NEW.piket_ubah            := OLD.piket_ubah;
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

CREATE OR REPLACE FUNCTION public.piket_boleh_ubah()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path TO 'public', 'pg_temp'
AS $$
  SELECT jwt_claim('sub') <> '' AND (
    public.lingkup_semua() OR COALESCE(
      (SELECT u.piket_ubah FROM public.users u WHERE u.id::text = jwt_claim('sub')),
      false
    )
  );
$$;

DROP POLICY IF EXISTS ptd_tulis ON public.piket_tamu_detail;
DROP POLICY IF EXISTS ptd_tambah ON public.piket_tamu_detail;
DROP POLICY IF EXISTS ptd_ubah ON public.piket_tamu_detail;
DROP POLICY IF EXISTS ptd_hapus ON public.piket_tamu_detail;

CREATE POLICY ptd_tambah ON public.piket_tamu_detail
  FOR INSERT TO anon, authenticated
  WITH CHECK (
    public.piket_boleh_ubah() AND (
      boleh_lihat_project(nama_sales, sales_division) OR lingkup_semua() OR public.piket_akses_semua()
      OR (NULLIF(btrim(COALESCE(nama_sales, '')), '') IS NULL AND NULLIF(btrim(COALESCE(tamu_instansi, '')), '') IS NULL)
    )
  );

CREATE POLICY ptd_ubah ON public.piket_tamu_detail
  FOR UPDATE TO anon, authenticated
  USING (
    public.piket_boleh_ubah() AND (
      boleh_lihat_project(nama_sales, sales_division) OR lingkup_semua() OR public.piket_akses_semua()
      OR (NULLIF(btrim(COALESCE(nama_sales, '')), '') IS NULL AND NULLIF(btrim(COALESCE(tamu_instansi, '')), '') IS NULL)
    )
  )
  WITH CHECK (
    public.piket_boleh_ubah() AND (
      boleh_lihat_project(nama_sales, sales_division) OR lingkup_semua() OR public.piket_akses_semua()
      OR (NULLIF(btrim(COALESCE(nama_sales, '')), '') IS NULL AND NULLIF(btrim(COALESCE(tamu_instansi, '')), '') IS NULL)
    )
  );

CREATE POLICY ptd_hapus ON public.piket_tamu_detail
  FOR DELETE TO anon, authenticated
  USING (
    public.piket_boleh_ubah() AND (
      boleh_lihat_project(nama_sales, sales_division) OR lingkup_semua() OR public.piket_akses_semua()
      OR (NULLIF(btrim(COALESCE(nama_sales, '')), '') IS NULL AND NULLIF(btrim(COALESCE(tamu_instansi, '')), '') IS NULL)
    )
  );

DROP POLICY IF EXISTS ppl_tambah ON public.piket_produk_lain;
DROP POLICY IF EXISTS ppl_hapus ON public.piket_produk_lain;
CREATE POLICY ppl_tambah ON public.piket_produk_lain
  FOR INSERT TO anon, authenticated
  WITH CHECK (
    public.piket_boleh_ubah()
    AND EXISTS (SELECT 1 FROM public.piket_tamu_detail d WHERE d.id = piket_produk_lain.kegiatan_id)
  );
CREATE POLICY ppl_hapus ON public.piket_produk_lain
  FOR DELETE TO anon, authenticated
  USING (
    public.piket_boleh_ubah()
    AND EXISTS (SELECT 1 FROM public.piket_tamu_detail d WHERE d.id = piket_produk_lain.kegiatan_id)
  );
