-- Skema insentif PTS IVP dan MVI 2026.
-- Syarat: incentive-skema-versi.sql, lalu incentive-lingkup-brand.sql.

INSERT INTO incentive_scheme_settings (scheme, updated_by, updated_at)
VALUES ('{
  "versi": 3,
  "porsi": [
    { "peran": "pic",        "label": "PIC Proyek",                    "persen": 60, "bagiRata": false },
    { "peran": "support",    "label": "Tim Support (Troubleshooting)", "persen": 17, "bagiRata": true  },
    { "peran": "supervisor", "label": "Supervisor",                    "persen": 15, "bagiRata": true  },
    { "peran": "manager",    "label": "Manager",                       "persen": 8,  "bagiRata": false }
  ],
  "tanpaSupport": { "pic": 55, "supervisor": 30, "manager": 15 },
  "jendelaSupportBulan": 12,
  "hangusSupervisorKe": "manager",
  "managerSebagaiPic": {
    "adaSupport":   { "pic": 70, "support": 30 },
    "tanpaSupport": { "pic": 100 }
  },
  "installerAktif": true,
  "installerRemotePersen": 15,
  "installerHanyaRemote": true,
  "installerBayarDiMuka": true,
  "porsiRemote": {
    "aktif": true,
    "adaSupport":   { "pic": 40, "support": 15, "supervisor": 20, "manager": 10, "installer": 15 },
    "tanpaSupport": { "pic": 55, "supervisor": 20, "manager": 10, "installer": 15 }
  },
  "tranche": [
    { "nomor": 1, "persen": 50, "tahunKe": 1 },
    { "nomor": 2, "persen": 35, "tahunKe": 2 },
    { "nomor": 3, "persen": 15, "tahunKe": 3 }
  ]
}'::jsonb, 'Proposal 2026 revisi Direktur (SQL)', NOW());

WITH terbaru AS (
  SELECT scheme FROM incentive_scheme_settings ORDER BY updated_at DESC LIMIT 1
)
SELECT
  (SELECT SUM((p->>'persen')::numeric) FROM terbaru, jsonb_array_elements(scheme->'porsi') p)                     AS total_onsite,
  (SELECT SUM(v::numeric) FROM terbaru, jsonb_each_text(scheme->'tanpaSupport') AS t(k,v))                        AS total_onsite_tanpa_support,
  (SELECT SUM(v::numeric) FROM terbaru, jsonb_each_text(scheme->'porsiRemote'->'adaSupport') AS t(k,v))           AS total_remote,
  (SELECT SUM(v::numeric) FROM terbaru, jsonb_each_text(scheme->'porsiRemote'->'tanpaSupport') AS t(k,v))         AS total_remote_tanpa_support,
  (SELECT SUM((t->>'persen')::numeric) FROM terbaru, jsonb_array_elements(scheme->'tranche') t)                   AS total_tahapan,
  (SELECT SUM(v::numeric) FROM terbaru, jsonb_each_text(scheme->'managerSebagaiPic'->'adaSupport') AS t(k,v))     AS total_mgr_pic_ada_ts,
  (SELECT SUM(v::numeric) FROM terbaru, jsonb_each_text(scheme->'managerSebagaiPic'->'tanpaSupport') AS t(k,v))   AS total_mgr_pic_tanpa_ts;
