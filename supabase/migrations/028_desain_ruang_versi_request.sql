-- Desain 3D: versi dan tautan ke Request Design Project.

alter table public.tools_desain_ruang
  add column if not exists versi integer not null default 1,
  add column if not exists diarsipkan_at timestamptz;

create table if not exists public.tools_desain_ruang_versi (
  id uuid primary key default gen_random_uuid(),
  desain_id uuid not null references public.tools_desain_ruang(id) on delete cascade,
  versi integer not null check (versi >= 1),
  nama text not null,
  data jsonb not null,

  ringkasan jsonb not null default '{}'::jsonb,

  gambar text,
  dibuat_oleh_nama text not null default '',
  created_at timestamptz not null default now(),
  unique (desain_id, versi)
);

create table if not exists public.request_desain_ruang (
  id uuid primary key default gen_random_uuid(),
  request_id uuid not null references public.project_requests(id) on delete cascade,
  room_idx integer not null default 0 check (room_idx >= 0),
  desain_id uuid not null references public.tools_desain_ruang(id) on delete restrict,
  versi_id uuid not null references public.tools_desain_ruang_versi(id) on delete restrict,
  versi integer not null,
  dilampirkan_oleh uuid references public.users(id) on delete set null,
  dilampirkan_oleh_nama text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),

  unique (request_id, desain_id)
);

create index if not exists request_desain_ruang_request on public.request_desain_ruang (request_id);
create index if not exists request_desain_ruang_desain on public.request_desain_ruang (desain_id);

alter table public.tools_desain_ruang_versi enable row level security;
alter table public.request_desain_ruang enable row level security;

insert into public.tools_desain_ruang_versi (desain_id, versi, nama, data, dibuat_oleh_nama, created_at)
select d.id, d.versi, d.nama, d.data, d.diubah_oleh_nama, d.updated_at
from public.tools_desain_ruang d
where not exists (select 1 from public.tools_desain_ruang_versi v where v.desain_id = d.id);

create or replace function public.tools_simpan_desain(
  p_id uuid, p_versi integer, p_nama text, p_data jsonb, p_jumlah integer,
  p_ringkasan jsonb, p_gambar text, p_user uuid, p_user_nama text
) returns table (id uuid, versi integer, updated_at timestamptz)
language plpgsql
security invoker
set search_path = public, pg_temp
as $$
#variable_conflict use_column
declare
  v_id uuid;
  v_versi integer;
  v_waktu timestamptz := now();
begin
  if p_id is null then
    insert into tools_desain_ruang (nama, data, jumlah_benda, dibuat_oleh, dibuat_oleh_nama, diubah_oleh_nama, versi, updated_at)
    values (p_nama, p_data, p_jumlah, p_user, p_user_nama, p_user_nama, 1, v_waktu)
    returning tools_desain_ruang.id into v_id;
    v_versi := 1;
  else
    update tools_desain_ruang d
       set nama = p_nama, data = p_data, jumlah_benda = p_jumlah, diubah_oleh_nama = p_user_nama,
           versi = d.versi + 1, updated_at = v_waktu, diarsipkan_at = null
     where d.id = p_id and d.versi = p_versi
    returning d.id, d.versi into v_id, v_versi;
    if v_id is null then
      raise exception 'konflik' using errcode = 'P0001';
    end if;
  end if;
  insert into tools_desain_ruang_versi (desain_id, versi, nama, data, ringkasan, gambar, dibuat_oleh_nama, created_at)
  values (v_id, v_versi, p_nama, p_data, coalesce(p_ringkasan, '{}'::jsonb), p_gambar, p_user_nama, v_waktu);
  return query select v_id, v_versi, v_waktu;
end;
$$;

revoke all on function public.tools_simpan_desain(uuid, integer, text, jsonb, integer, jsonb, text, uuid, text) from public, anon, authenticated;
grant execute on function public.tools_simpan_desain(uuid, integer, text, jsonb, integer, jsonb, text, uuid, text) to service_role;
