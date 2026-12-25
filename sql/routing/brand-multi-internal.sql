-- Brand: satu Sales External dapat ditangani dua Sales Internal (MVI dan IVP).

ALTER TABLE division_ivp_mappings
  ADD COLUMN IF NOT EXISTS brand_type text;

ALTER TABLE reminders ADD COLUMN IF NOT EXISTS brand text;
ALTER TABLE reminders ADD COLUMN IF NOT EXISTS internal_sales_id_2 uuid;
ALTER TABLE reminders ADD COLUMN IF NOT EXISTS internal_approved_at_2 timestamptz;

ALTER TABLE project_requests ADD COLUMN IF NOT EXISTS brand text;
ALTER TABLE project_requests ADD COLUMN IF NOT EXISTS internal_sales_id_2 uuid;
ALTER TABLE project_requests ADD COLUMN IF NOT EXISTS internal_approved_at_2 timestamptz;

ALTER TABLE tickets ADD COLUMN IF NOT EXISTS brand text;
ALTER TABLE tickets ADD COLUMN IF NOT EXISTS internal_sales_id_2 uuid;
