-- Piket Showroom: kegiatan internal terlihat oleh Sales dan Marketing.

DROP POLICY IF EXISTS ptd_baca ON public.piket_tamu_detail;
CREATE POLICY ptd_baca ON public.piket_tamu_detail
  FOR SELECT TO anon, authenticated
  USING (
    (
      jwt_claim('sub') <> ''
      AND (
        boleh_lihat_project(nama_sales, sales_division)
        OR lingkup_semua()

        OR (
          NULLIF(btrim(COALESCE(nama_sales, '')), '') IS NULL
          AND NULLIF(btrim(COALESCE(tamu_instansi, '')), '') IS NULL
        )
      )
    )
    OR public.piket_akses_semua()
  );
