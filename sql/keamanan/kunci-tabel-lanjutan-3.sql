-- Penguncian tabel operasional, bagian 3.
-- Pembatalan: ALTER TABLE <nama_tabel> DISABLE ROW LEVEL SECURITY;

BEGIN;

DO $$
DECLARE kurang text;
BEGIN
  SELECT string_agg(f, ', ') INTO kurang
  FROM unnest(ARRAY['jwt_claim','jwt_user_id','jwt_full_name','lingkup_semua','buang_policy_lama']) AS f
  WHERE NOT EXISTS (
    SELECT 1 FROM pg_proc p JOIN pg_namespace n ON n.oid = p.pronamespace
    WHERE n.nspname = 'public' AND p.proname = f
  );
  IF kurang IS NOT NULL THEN
    RAISE EXCEPTION 'Fondasi belum lengkap - fungsi belum ada: %.', kurang;
  END IF;
END $$;

ALTER TABLE daily_reports ENABLE ROW LEVEL SECURITY;
SELECT buang_policy_lama('daily_reports');

CREATE POLICY dr_baca ON daily_reports FOR SELECT TO anon, authenticated
  USING (jwt_claim('sub') <> '');
CREATE POLICY dr_tambah ON daily_reports FOR INSERT TO anon, authenticated
  WITH CHECK (user_id::text = jwt_claim('sub') OR lingkup_semua());
CREATE POLICY dr_ubah ON daily_reports FOR UPDATE TO anon, authenticated
  USING      (user_id::text = jwt_claim('sub') OR lingkup_semua())
  WITH CHECK (user_id::text = jwt_claim('sub') OR lingkup_semua());

ALTER TABLE brand_pic_mappings ENABLE ROW LEVEL SECURITY;
SELECT buang_policy_lama('brand_pic_mappings');

CREATE POLICY bpm_baca ON brand_pic_mappings FOR SELECT TO anon, authenticated
  USING (jwt_claim('sub') <> '');
CREATE POLICY bpm_tulis ON brand_pic_mappings FOR ALL TO anon, authenticated
  USING      (jwt_claim('user_role') IN ('admin','superadmin'))
  WITH CHECK (jwt_claim('user_role') IN ('admin','superadmin'));

ALTER TABLE product_team_map ENABLE ROW LEVEL SECURITY;
SELECT buang_policy_lama('product_team_map');

CREATE POLICY ptm_baca ON product_team_map FOR SELECT TO anon, authenticated
  USING (jwt_claim('sub') <> '');
CREATE POLICY ptm_tulis ON product_team_map FOR ALL TO anon, authenticated
  USING      (jwt_claim('user_role') IN ('admin','superadmin'))
  WITH CHECK (jwt_claim('user_role') IN ('admin','superadmin'));

ALTER TABLE pts_team_mappings ENABLE ROW LEVEL SECURITY;
SELECT buang_policy_lama('pts_team_mappings');

CREATE POLICY ptsm_baca ON pts_team_mappings FOR SELECT TO anon, authenticated
  USING (jwt_claim('sub') <> '');

ALTER TABLE incentive_tranches ENABLE ROW LEVEL SECURITY;
SELECT buang_policy_lama('incentive_tranches');

CREATE POLICY it_baca ON incentive_tranches FOR SELECT TO anon, authenticated
  USING (jwt_claim('sub') <> '');
CREATE POLICY it_tambah ON incentive_tranches FOR INSERT TO anon, authenticated
  WITH CHECK (jwt_claim('sub') <> '');
CREATE POLICY it_ubah ON incentive_tranches FOR UPDATE TO anon, authenticated
  USING      (jwt_claim('user_role') IN ('admin','superadmin'))
  WITH CHECK (jwt_claim('user_role') IN ('admin','superadmin'));

ALTER TABLE late_ticket_links ENABLE ROW LEVEL SECURITY;
SELECT buang_policy_lama('late_ticket_links');

CREATE POLICY ltl_baca ON late_ticket_links FOR SELECT TO anon, authenticated
  USING (jwt_claim('sub') <> '');

ALTER TABLE piket_produk_lain ENABLE ROW LEVEL SECURITY;
SELECT buang_policy_lama('piket_produk_lain');

CREATE POLICY ppl_baca ON piket_produk_lain FOR SELECT TO anon, authenticated
  USING (EXISTS (SELECT 1 FROM piket_tamu_detail d WHERE d.id = piket_produk_lain.kegiatan_id));
CREATE POLICY ppl_tambah ON piket_produk_lain FOR INSERT TO anon, authenticated
  WITH CHECK (EXISTS (SELECT 1 FROM piket_tamu_detail d WHERE d.id = piket_produk_lain.kegiatan_id));
CREATE POLICY ppl_hapus ON piket_produk_lain FOR DELETE TO anon, authenticated
  USING (EXISTS (SELECT 1 FROM piket_tamu_detail d WHERE d.id = piket_produk_lain.kegiatan_id));

SELECT c.relname AS tabel, c.relrowsecurity AS rls_aktif,
       COALESCE(string_agg(DISTINCT p.cmd, ', ' ORDER BY p.cmd), '(tidak ada policy)') AS perintah_tersaring
FROM pg_class c
LEFT JOIN pg_policies p ON p.schemaname = 'public' AND p.tablename = c.relname
WHERE c.relnamespace = 'public'::regnamespace
  AND c.relname IN ('daily_reports','brand_pic_mappings','product_team_map',
                    'pts_team_mappings','incentive_tranches','late_ticket_links',
                    'piket_produk_lain')
GROUP BY c.relname, c.relrowsecurity
ORDER BY c.relname;

COMMIT;
