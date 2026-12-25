-- Ringkasan jumlah item per checklist.

create or replace view public.checklist_stat_daftar
with (security_invoker = true) as
select daftar_id,
       count(*)::int as total,
       (count(*) filter (where selesai))::int as selesai,
       (count(*) filter (where kendala and not selesai))::int as kendala
from public.checklist_item
group by daftar_id;

revoke all on public.checklist_stat_daftar from anon, authenticated;
