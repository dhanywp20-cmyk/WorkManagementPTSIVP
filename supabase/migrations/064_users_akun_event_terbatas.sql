-- Akun peserta event tidak dapat membaca peserta event lain.

create or replace function public.akun_event_saya() returns boolean
  language sql stable security definer set search_path to 'public', 'pg_temp' as
$$ select coalesce((select u.daftar_via_event from public.users u where u.id::text = jwt_claim('sub')), false) $$;

alter policy users_baca on public.users using (
  jwt_claim('sub') <> '' and (
    not akun_event_saya()
    or id::text = jwt_claim('sub')
    or not coalesce(daftar_via_event, false)
  )
);
