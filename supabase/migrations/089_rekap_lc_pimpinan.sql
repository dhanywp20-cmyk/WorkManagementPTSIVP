-- KPI Team: akun pimpinan membaca faktor kelulusan LC yang sama (2026-12-15).
--
-- Masalah: kpi_lc_periode() (migrasi 084) sudah mengizinkan pimpinan membaca
-- rekap semua anggota, tetapi rekap_lc_tahunan() belum. Untuk akun pimpinan
-- tanpa Full Access fungsi itu hanya mengembalikan dirinya sendiri, sehingga
-- faktor LC anggota dianggap 1 dan potongan KPI tidak terlihat
-- (Ferdinan 64% di akun pimpinan, 43% di akun admin).
--
-- Yang berubah hanya penjaganya; hitungannya tetap. Hasilnya berupa AGREGAT
-- per anggota, akses baris mentah lc_quiz_attempts tidak dibuka.
--
-- Aman dijalankan ulang. Batal: jalankan ulang definisi di migrasi 017.

create or replace function public.rekap_lc_tahunan(p_user_ids uuid[], p_tahun int)
returns table (user_id uuid, wajib int, lulus int, gagal int, tidak_ikut int)
language plpgsql stable security definer set search_path = public, pg_temp as
$$
declare
  v_tim text; v_jab text;
begin
  -- Penjaga SELALU aktif kecuali superuser (SQL editor/migrasi) - bukan
  -- bergantung pada nama role PostgREST.
  if session_user not in ('postgres', 'supabase_admin') then
    if public.jwt_claim('sub') = '' then raise exception 'Harus login'; end if;
    if not (public.admin_atau_full_access() or public.pimpinan_lihat_semua()) then
      select u.team_type, u.jabatan into v_tim, v_jab from public.users u where u.id = public.jwt_user_id();
      if v_jab = 'Supervisor' and public.jwt_claim('user_role') = 'team' then
        p_user_ids := array(select u.id from public.users u where u.id = any(p_user_ids) and u.team_type = v_tim);
      else
        p_user_ids := array(select x from unnest(p_user_ids) x where x = public.jwt_user_id());
      end if;
    end if;
  end if;

  return query
  with s as (
    select q.id, q.target_user_ids, coalesce(q.allow_retake, false) boleh_ulang,
      (q.closed_at is not null
        or (q.close_at is not null and q.close_at < now())
        or (q.is_active = false and exists (
              select 1 from public.lc_quiz_attempts a2 where a2.quiz_session_id = q.id and a2.is_submitted))) selesai
    from public.lc_quiz_sessions q
    where extract(year from (coalesce(q.open_at, q.scheduled_at, q.created_at) at time zone 'Asia/Jakarta')) = p_tahun
  ), per as (
    select x uid, s.selesai, s.boleh_ulang,
      x = any(coalesce(s.target_user_ids, '{}'::uuid[])) ditargetkan,
      count(a.id) n,
      coalesce(bool_or(a.passed), false) ada_lulus,
      coalesce(bool_or(a.grading_status = 'pending_review'), false) ada_pending
    from unnest(p_user_ids) x
    cross join s
    left join public.lc_quiz_attempts a on a.quiz_session_id = s.id and a.user_id = x and a.is_submitted
    group by x, s.id, s.selesai, s.boleh_ulang, s.target_user_ids
  ), status as (
    select uid,
      case
        when n > 0 and ada_lulus then 'lulus'
        when n > 0 and ada_pending then null
        when n > 0 and boleh_ulang and not selesai then null
        when n > 0 then 'gagal'
        when ditargetkan and selesai then 'tidak_ikut'
      end st
    from per
  )
  select x,
    count(st.st)::int,
    count(*) filter (where st.st = 'lulus')::int,
    count(*) filter (where st.st = 'gagal')::int,
    count(*) filter (where st.st = 'tidak_ikut')::int
  from unnest(p_user_ids) x
  left join status st on st.uid = x
  group by x;
end;
$$;
