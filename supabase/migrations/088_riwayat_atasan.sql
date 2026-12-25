-- Riwayat atasan per user.

create table if not exists public.riwayat_atasan (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users(id) on delete cascade,
  atasan_id uuid references public.users(id) on delete set null,
  berlaku_dari date,
  berlaku_sampai date,
  catatan text,
  dicatat_oleh text,
  created_at timestamptz not null default now(),
  constraint riwayat_atasan_rentang_sah check (berlaku_dari is null or berlaku_sampai is null or berlaku_dari <= berlaku_sampai),
  constraint riwayat_atasan_bukan_diri_sendiri check (atasan_id is null or atasan_id <> user_id)
);
create index if not exists idx_riwayat_atasan_user on public.riwayat_atasan(user_id);
create index if not exists idx_riwayat_atasan_atasan on public.riwayat_atasan(atasan_id);

alter table public.riwayat_atasan enable row level security;

drop policy if exists riwayat_atasan_baca on public.riwayat_atasan;
create policy riwayat_atasan_baca on public.riwayat_atasan
  for select to anon, authenticated
  using (public.jwt_claim('sub') <> '' or public.admin_atau_full_access());

drop policy if exists riwayat_atasan_tulis_tambah on public.riwayat_atasan;
create policy riwayat_atasan_tulis_tambah on public.riwayat_atasan
  for insert to anon, authenticated with check (public.admin_atau_full_access());

drop policy if exists riwayat_atasan_tulis_ubah on public.riwayat_atasan;
create policy riwayat_atasan_tulis_ubah on public.riwayat_atasan
  for update to anon, authenticated
  using (public.admin_atau_full_access()) with check (public.admin_atau_full_access());

drop policy if exists riwayat_atasan_tulis_hapus on public.riwayat_atasan;
create policy riwayat_atasan_tulis_hapus on public.riwayat_atasan
  for delete to anon, authenticated using (public.admin_atau_full_access());

create or replace function public.catat_riwayat_atasan()
returns trigger
language plpgsql
security definer
set search_path to 'public', 'pg_temp'
as $$
declare
  v_hari date := (now() at time zone 'Asia/Jakarta')::date;
  v_oleh text := nullif(public.jwt_claim('user_name'), '');
  v_tutup int;
begin
  if new.atasan_id is not distinct from old.atasan_id then
    return new;
  end if;

  delete from public.riwayat_atasan
   where user_id = new.id and berlaku_sampai is null and berlaku_dari >= v_hari;

  update public.riwayat_atasan
     set berlaku_sampai = v_hari - 1
   where user_id = new.id and berlaku_sampai is null
     and (berlaku_dari is null or berlaku_dari <= v_hari - 1);
  get diagnostics v_tutup = row_count;

  if v_tutup = 0 and old.atasan_id is not null
     and not exists (select 1 from public.riwayat_atasan
                      where user_id = new.id and berlaku_sampai = v_hari - 1) then
    insert into public.riwayat_atasan (user_id, atasan_id, berlaku_dari, berlaku_sampai, catatan, dicatat_oleh)
    values (new.id, old.atasan_id, null, v_hari - 1, 'otomatis: atasan sebelum perubahan', v_oleh);
  end if;

  if new.atasan_id is not null then
    insert into public.riwayat_atasan (user_id, atasan_id, berlaku_dari, berlaku_sampai, catatan, dicatat_oleh)
    values (new.id, new.atasan_id, v_hari, null, 'otomatis: atasan diubah', v_oleh);
  end if;
  return new;
end;
$$;

drop trigger if exists users_catat_riwayat_atasan on public.users;
create trigger users_catat_riwayat_atasan
  after update of atasan_id on public.users
  for each row execute function public.catat_riwayat_atasan();

insert into public.riwayat_atasan (user_id, atasan_id, berlaku_dari, berlaku_sampai, catatan, dicatat_oleh)
select u.id, u.atasan_id, null, null, 'awal: atasan saat riwayat mulai dicatat', 'sistem'
  from public.users u
 where u.atasan_id is not null
   and not exists (select 1 from public.riwayat_atasan r where r.user_id = u.id);
