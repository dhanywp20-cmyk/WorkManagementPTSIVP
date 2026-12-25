-- Request Schedule: persetujuan Sales Internal.

ALTER TABLE reminders ADD COLUMN IF NOT EXISTS routing_status TEXT;
ALTER TABLE reminders ADD COLUMN IF NOT EXISTS internal_sales_id UUID REFERENCES users(id);
ALTER TABLE reminders ADD COLUMN IF NOT EXISTS internal_approved_by UUID REFERENCES users(id);
ALTER TABLE reminders ADD COLUMN IF NOT EXISTS internal_approved_at TIMESTAMPTZ;

CREATE INDEX IF NOT EXISTS idx_reminders_internal_sales ON reminders(internal_sales_id) WHERE internal_sales_id IS NOT NULL;

UPDATE users SET is_internal_sales = TRUE
WHERE role = 'guest'
  AND (sales_division IN ('IVP', 'MVI') OR team_type = 'Marketing')
  AND is_internal_sales IS DISTINCT FROM TRUE;

ALTER TABLE reminders ADD COLUMN IF NOT EXISTS rejection_reason TEXT;
