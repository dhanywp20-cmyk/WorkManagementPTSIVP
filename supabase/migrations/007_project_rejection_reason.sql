-- Request Design Project: alasan penolakan.

ALTER TABLE project_requests
  ADD COLUMN IF NOT EXISTS rejection_reason TEXT;
