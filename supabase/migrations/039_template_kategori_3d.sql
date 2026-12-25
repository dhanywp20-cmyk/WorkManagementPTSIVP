-- Desain 3D: template per kategori ruangan.

create table if not exists public.tools_template_kategori (
  kategori text primary key check (kategori ~ '^[a-z][a-z-]{1,39}$'),
  nama text not null check (char_length(nama) between 1 and 120),
  data jsonb not null,
  ditetapkan_oleh uuid references public.users(id) on delete set null,
  ditetapkan_oleh_nama text,
  updated_at timestamptz not null default now()
);

alter table public.tools_template_kategori enable row level security;

comment on table public.tools_template_kategori is
  'Template default per kategori Desain 3D (Tools Team), ditetapkan Admin. Diakses lewat /api/tools-team/template-kategori.';
