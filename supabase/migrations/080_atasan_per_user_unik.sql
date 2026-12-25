-- Satu atasan langsung per user.

delete from public.user_supervisor_mappings a
  using public.user_supervisor_mappings b
  where a.user_id = b.user_id and a.supervisor_id = b.supervisor_id and a.ctid > b.ctid;
delete from public.user_supervisor_mappings where user_id = supervisor_id;

do $$
begin
  if not exists (select 1 from pg_constraint where conname = 'user_supervisor_mappings_user_supervisor_unik') then
    alter table public.user_supervisor_mappings
      add constraint user_supervisor_mappings_user_supervisor_unik unique (user_id, supervisor_id);
  end if;
  if not exists (select 1 from pg_constraint where conname = 'user_supervisor_mappings_bukan_diri_sendiri') then
    alter table public.user_supervisor_mappings
      add constraint user_supervisor_mappings_bukan_diri_sendiri check (user_id <> supervisor_id);
  end if;
end $$;
