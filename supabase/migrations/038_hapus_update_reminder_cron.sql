-- Penghapusan RPC update_reminder_cron.

do $$
begin
  if exists (select 1 from pg_extension where extname = 'pg_cron') then
    perform cron.unschedule(jobid) from cron.job where jobname = 'daily-reminder';
  end if;
end $$;

drop function if exists public.update_reminder_cron(integer, integer, text, boolean);
