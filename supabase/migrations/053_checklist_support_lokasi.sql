-- Project Progress: nama support di lokasi per checklist.

ALTER TABLE public.checklist_daftar
  ADD COLUMN IF NOT EXISTS support_lokasi text NOT NULL DEFAULT '';
