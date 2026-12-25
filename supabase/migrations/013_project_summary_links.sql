-- Summary Project: tautan manual ke nama proyek.

create table if not exists public.project_summary_links (
  id uuid primary key default gen_random_uuid(),
  source_table text not null check (source_table in ('reminders','tickets','project_requests','form_reviews')),
  source_id uuid not null,
  canonical_project_name text not null,
  linked_by text,
  linked_at timestamptz not null default now(),
  unique (source_table, source_id)
);

alter table public.project_summary_links enable row level security;

create policy psl_select on public.project_summary_links
  for select to anon, authenticated using (true);

create policy psl_write on public.project_summary_links
  for all to anon, authenticated
  using (jwt_claim('user_role') in ('admin','superadmin'))
  with check (jwt_claim('user_role') in ('admin','superadmin'));
