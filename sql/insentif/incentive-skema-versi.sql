-- Incentive PTS: skema dikunci per proyek dan riwayatnya disimpan.

ALTER TABLE incentive_tranches
  ADD COLUMN IF NOT EXISTS scheme_snapshot JSONB,
  ADD COLUMN IF NOT EXISTS scheme_label    TEXT;

COMMENT ON COLUMN incentive_tranches.scheme_snapshot IS
  'Salinan utuh SkemaInsentif yang berlaku saat tahapan ini dibuat. Perhitungan memakai ini, bukan skema terkini.';
COMMENT ON COLUMN incentive_tranches.scheme_label IS
  'Penanda skema untuk rekap ke Finance, mis. "Skema 12 Agu 2026 - Dhany Wahyu".';

ALTER TABLE incentive_tranches DROP CONSTRAINT IF EXISTS incentive_tranches_tranche_number_check;
ALTER TABLE incentive_tranches
  ADD CONSTRAINT incentive_tranches_tranche_number_check CHECK (tranche_number >= 1);

CREATE UNIQUE INDEX IF NOT EXISTS incentive_tranches_unik_per_proyek
  ON incentive_tranches (project_id, tranche_number);

CREATE INDEX IF NOT EXISTS incentive_scheme_settings_terbaru
  ON incentive_scheme_settings (updated_at DESC);

COMMENT ON TABLE incentive_scheme_settings IS
  'Riwayat aturan pembagian insentif - TAMBAH-SAJA. Baris terbaru yang berlaku; baris lama adalah bukti perhitungan periode sebelumnya dan tidak boleh dihapus.';

SELECT
  (SELECT COUNT(*) FROM information_schema.columns
    WHERE table_name = 'incentive_tranches' AND column_name IN ('scheme_snapshot','scheme_label')) AS kolom_baru_terpasang,
  (SELECT COUNT(*) FROM incentive_scheme_settings) AS jumlah_versi_skema,
  (SELECT COUNT(*) FROM incentive_tranches WHERE scheme_snapshot IS NULL) AS tahapan_tanpa_salinan;
