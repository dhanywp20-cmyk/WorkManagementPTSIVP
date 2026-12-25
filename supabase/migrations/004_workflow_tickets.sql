-- Kolom alur kerja pada tabel tickets.

ALTER TABLE tickets
  ADD COLUMN IF NOT EXISTS rejection_reason TEXT;

ALTER TABLE tickets
  ADD COLUMN IF NOT EXISTS reminder_id UUID REFERENCES reminders(id) ON DELETE SET NULL;

CREATE INDEX IF NOT EXISTS idx_tickets_reminder ON tickets(reminder_id) WHERE reminder_id IS NOT NULL;

ALTER TABLE tickets
  ADD COLUMN IF NOT EXISTS escalation_notified_at TIMESTAMPTZ;

ALTER TABLE tickets
  ADD COLUMN IF NOT EXISTS priority TEXT DEFAULT 'Medium'
  CHECK (priority IN ('Low', 'Medium', 'High', 'Critical'));

CREATE OR REPLACE VIEW stuck_tickets AS
SELECT
  t.id,
  t.project_name,
  t.issue_case,
  t.assign_name,
  t.status,
  t.priority,
  t.created_at,
  t.escalation_notified_at,

  COALESCE(
    (SELECT MAX(created_at) FROM activity_logs WHERE ticket_id = t.id),
    t.created_at
  ) AS last_activity_at,

  EXTRACT(EPOCH FROM (NOW() - COALESCE(
    (SELECT MAX(created_at) FROM activity_logs WHERE ticket_id = t.id),
    t.created_at
  ))) / 3600 AS hours_idle
FROM tickets t
WHERE t.status IN ('Pending', 'Call', 'Onsite', 'In Progress',
                   'Waiting sparepart', 'Waiting PO from Sales', 'Submit RMA')
  AND t.status != 'Rejected'

  AND (t.escalation_notified_at IS NULL OR t.escalation_notified_at < NOW() - INTERVAL '24 hours');

COMMENT ON VIEW stuck_tickets IS
  'Tiket aktif yang tidak ada aktivitas > threshold — digunakan oleh cron eskalasi';
