-- Request Design Project: brand display ruangan pertama dan display kedua.

ALTER TABLE project_requests
  ADD COLUMN IF NOT EXISTS brand_display              TEXT,
  ADD COLUMN IF NOT EXISTS brand_display_pic_id       TEXT,
  ADD COLUMN IF NOT EXISTS brand_display_pic_name     TEXT,
  ADD COLUMN IF NOT EXISTS brand_display_2            TEXT,
  ADD COLUMN IF NOT EXISTS brand_display_2_pic_id     TEXT,
  ADD COLUMN IF NOT EXISTS brand_display_2_pic_name   TEXT,
  ADD COLUMN IF NOT EXISTS brand_middleware           TEXT,
  ADD COLUMN IF NOT EXISTS brand_middleware_pic_id    TEXT,
  ADD COLUMN IF NOT EXISTS brand_middleware_pic_name  TEXT;

COMMENT ON COLUMN project_requests.brand_display_2 IS
  'Brand display KEDUA untuk Ruangan 1 — satu ruangan bisa memakai dua produk display dengan PIC berbeda';
