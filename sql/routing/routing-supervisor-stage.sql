-- Request Design Project dan Ticket Troubleshooting: tahap Supervisor.

ALTER TABLE project_requests
  ADD COLUMN IF NOT EXISTS assigned_supervisor_id uuid;

ALTER TABLE tickets
  ADD COLUMN IF NOT EXISTS assigned_supervisor_id uuid;

ALTER TABLE tickets
  ADD COLUMN IF NOT EXISTS routing_status text;

ALTER TABLE tickets
  ADD COLUMN IF NOT EXISTS internal_sales_id uuid;
