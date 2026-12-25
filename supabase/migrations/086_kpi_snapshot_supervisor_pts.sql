-- KPI Team: Supervisor PTS dapat menyimpan snapshot timnya.

create or replace function public.boleh_snapshot_kpi(p_team_type text)
returns boolean
language sql
stable
security definer
set search_path to 'public', 'pg_temp'
as $$
  select public.admin_atau_full_access()
      or exists (
           select 1 from public.users u
            where u.id::text = jwt_claim('sub')
              and u.role = 'team'
              and u.jabatan = 'Supervisor'
              and u.team_type like 'Team PTS%'
              and u.team_type = p_team_type
         );
$$;

drop policy if exists kps_tulis_tambah on public.kpi_period_snapshots;
create policy kps_tulis_tambah on public.kpi_period_snapshots
  for insert to anon, authenticated
  with check (public.boleh_snapshot_kpi(team_type));

drop policy if exists ksm_insert on public.kpi_snapshot_members;
create policy ksm_insert on public.kpi_snapshot_members
  for insert to anon, authenticated
  with check (
    public.admin_atau_full_access()
    or exists (
      select 1 from public.kpi_period_snapshots s
       where s.id = snapshot_id
         and public.boleh_snapshot_kpi(s.team_type)
    )
  );
