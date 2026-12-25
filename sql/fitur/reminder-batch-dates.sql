-- Request Schedule: batch_id untuk jadwal beberapa tanggal.

ALTER TABLE reminders ADD COLUMN IF NOT EXISTS batch_id UUID;
CREATE INDEX IF NOT EXISTS idx_reminders_batch_id ON reminders(batch_id) WHERE batch_id IS NOT NULL;

ALTER TABLE form_reviews ADD COLUMN IF NOT EXISTS batch_id UUID;
CREATE INDEX IF NOT EXISTS idx_form_reviews_batch_id ON form_reviews(batch_id) WHERE batch_id IS NOT NULL;
