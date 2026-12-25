-- Tools Team: desain ruang 3D tersimpan di server.

create table if not exists public.tools_desain_ruang (
  id uuid primary key default gen_random_uuid(),
  nama text not null check (char_length(nama) between 1 and 120),

  data jsonb not null,
  jumlah_benda integer not null default 0,
  dibuat_oleh uuid references public.users(id) on delete set null,
  dibuat_oleh_nama text not null default '',
  diubah_oleh_nama text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists tools_desain_ruang_diubah on public.tools_desain_ruang (updated_at desc);
create index if not exists tools_desain_ruang_dibuat_oleh on public.tools_desain_ruang (dibuat_oleh);

alter table public.tools_desain_ruang enable row level security;
