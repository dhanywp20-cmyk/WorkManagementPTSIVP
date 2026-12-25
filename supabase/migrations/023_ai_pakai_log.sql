-- Catatan dan batas pemakaian AI per user.

create table if not exists public.ai_pakai_log (
  id bigserial primary key,
  user_id uuid not null,
  fitur text not null,
  created_at timestamptz not null default now()
);
create index if not exists ai_pakai_log_user_waktu on public.ai_pakai_log (user_id, created_at desc);
alter table public.ai_pakai_log enable row level security;
revoke all on public.ai_pakai_log from anon, authenticated;
