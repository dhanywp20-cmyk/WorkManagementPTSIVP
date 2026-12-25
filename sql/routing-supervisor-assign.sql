-- Routing: Admin / Manager ke Supervisor, lalu ke tim.

ALTER TABLE reminders ADD COLUMN IF NOT EXISTS assigned_supervisor_id UUID REFERENCES users(id);
CREATE INDEX IF NOT EXISTS idx_reminders_assigned_supervisor ON reminders(assigned_supervisor_id) WHERE assigned_supervisor_id IS NOT NULL;
