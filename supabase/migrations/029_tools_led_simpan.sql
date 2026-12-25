-- Kalkulator LED: hitungan tersimpan di server.

create table if not exists public.tools_led_simpan (
  id uuid primary key default gen_random_uuid(),
  nama text not null check (char_length(nama) between 1 and 120),
  data jsonb not null,
  ringkasan jsonb not null default '{}'::jsonb,
  dibuat_oleh uuid references public.users(id) on delete set null,
  dibuat_oleh_nama text not null default '',
  diubah_oleh_nama text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists tools_led_simpan_diubah on public.tools_led_simpan (updated_at desc);

alter table public.tools_led_simpan enable row level security;
