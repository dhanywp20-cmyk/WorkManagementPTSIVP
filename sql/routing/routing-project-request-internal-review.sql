-- Request Design Project: persetujuan Sales Internal.

ALTER TABLE project_requests ADD COLUMN IF NOT EXISTS routing_status TEXT;
ALTER TABLE project_requests ADD COLUMN IF NOT EXISTS internal_sales_id UUID REFERENCES users(id);
ALTER TABLE project_requests ADD COLUMN IF NOT EXISTS internal_approved_by UUID REFERENCES users(id);
ALTER TABLE project_requests ADD COLUMN IF NOT EXISTS internal_approved_at TIMESTAMPTZ;

CREATE INDEX IF NOT EXISTS idx_project_requests_internal_sales ON project_requests(internal_sales_id) WHERE internal_sales_id IS NOT NULL;
