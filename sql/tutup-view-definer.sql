-- View dan RPC mengikuti RLS pemanggilnya.

REVOKE ALL ON public.vw_tech_note_kpi     FROM anon, authenticated;
REVOKE ALL ON public.notification_tickets FROM anon, authenticated;
REVOKE ALL ON public.stuck_tickets        FROM anon, authenticated;

CREATE OR REPLACE FUNCTION public.update_reminder_cron(
  p_hour_wib integer, p_minute integer, p_day_of_week text, p_active boolean)
RETURNS text
LANGUAGE plpgsql
SECURITY DEFINER

SET search_path = public, cron, net, pg_temp
AS $function$
DECLARE
  v_utc_hour  integer;
  v_cron_expr text;
  v_url       text := 'https://frxdbqcojaiosjoghdqk.supabase.co/functions/v1/daily-reminder';
  v_key       text;
  v_headers   text;
BEGIN
  IF jwt_claim('user_role') NOT IN ('admin', 'superadmin') THEN
    RAISE EXCEPTION 'Hanya admin yang boleh mengubah jadwal reminder.';
  END IF;

  SELECT nilai INTO v_key FROM rahasia_integrasi WHERE kunci = 'supabase.service_role_key';
  IF v_key IS NULL THEN
    RAISE EXCEPTION 'supabase.service_role_key belum ada di rahasia_integrasi.';
  END IF;
  v_headers := '{"Content-Type": "application/json", "Authorization": "Bearer ' || v_key || '"}';

  v_utc_hour := MOD(p_hour_wib - 7 + 24, 24);
  v_cron_expr := p_minute::text || ' ' || v_utc_hour::text || ' * * ' || p_day_of_week;

  PERFORM cron.unschedule(jobid) FROM cron.job WHERE jobname = 'daily-reminder';

  IF p_active THEN
    PERFORM cron.schedule(
      'daily-reminder',
      v_cron_expr,
      'SELECT net.http_post(url:=''' || v_url || ''', headers:=''' || v_headers || '''::jsonb, body:=''{}''::jsonb);'
    );
  END IF;

  RETURN 'OK: WIB ' || p_hour_wib || ':' || LPAD(p_minute::text,2,'0') ||
         ' = UTC ' || v_utc_hour || ':' || LPAD(p_minute::text,2,'0') ||
         ' | cron: ' || v_cron_expr;
END;
$function$;

SELECT 'vw_tech_note_kpi'     AS objek, has_table_privilege('anon','public.vw_tech_note_kpi','SELECT')     AS anon_boleh_baca
UNION ALL SELECT 'notification_tickets', has_table_privilege('anon','public.notification_tickets','SELECT')
UNION ALL SELECT 'stuck_tickets',        has_table_privilege('anon','public.stuck_tickets','SELECT');
