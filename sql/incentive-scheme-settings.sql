-- Incentive PTS: skema pembagian disimpan sebagai data.

CREATE TABLE IF NOT EXISTS incentive_scheme_settings (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  scheme      JSONB       NOT NULL,
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_by  TEXT
);

COMMENT ON TABLE  incentive_scheme_settings IS
  'Satu baris berisi seluruh aturan pembagian insentif. Baris terbaru yang berlaku.';
COMMENT ON COLUMN incentive_scheme_settings.scheme IS
  'Lihat SkemaInsentif di lib/incentive-scheme.ts untuk bentuk datanya.';

INSERT INTO incentive_scheme_settings (scheme, updated_by)
SELECT '{
  "versi": 2,
  "porsi": [
    { "peran": "pic",        "label": "PIC Proyek",                    "persen": 50, "bagiRata": true  },
    { "peran": "support",    "label": "Tim Support (Troubleshooting)", "persen": 20, "bagiRata": true  },
    { "peran": "supervisor", "label": "Supervisor",                    "persen": 15, "bagiRata": true  },
    { "peran": "manager",    "label": "Manager",                       "persen": 15, "bagiRata": false }
  ],
  "tanpaSupport": { "pic": 60, "supervisor": 20, "manager": 20 },
  "jendelaSupportBulan": 12,
  "hangusSupervisorKe": "manager",
  "managerSebagaiPic": { "pic": 100 },
  "installerRemotePersen": 0,
  "installerBayarDiMuka": true,
  "tranche": [
    { "nomor": 1, "persen": 50, "tahunKe": 1 },
    { "nomor": 2, "persen": 35, "tahunKe": 2 },
    { "nomor": 3, "persen": 15, "tahunKe": 3 }
  ]
}'::jsonb, 'migrasi awal'
WHERE NOT EXISTS (SELECT 1 FROM incentive_scheme_settings);

ALTER TABLE incentive_scheme_settings ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS incentive_scheme_baca ON incentive_scheme_settings;
CREATE POLICY incentive_scheme_baca ON incentive_scheme_settings
  FOR SELECT USING (true);

DROP POLICY IF EXISTS incentive_scheme_tulis ON incentive_scheme_settings;
CREATE POLICY incentive_scheme_tulis ON incentive_scheme_settings
  FOR ALL USING (true) WITH CHECK (true);
