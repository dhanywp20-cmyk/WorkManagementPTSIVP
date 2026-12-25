-- Incentive PTS: penetapan level dan tarif dihapus dari platform.

drop table if exists public.incentive_penetapan_log;
drop table if exists public.incentive_penetapan;

update public.incentive_scheme_settings set scheme = scheme - 'tarif' where scheme ? 'tarif';
update public.incentive_tranches set scheme_snapshot = scheme_snapshot - 'tarif' where scheme_snapshot ? 'tarif';
