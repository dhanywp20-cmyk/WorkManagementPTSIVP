-- Pemeriksaan proyek Incentive tanpa tanggal BAST. Hanya membaca.

select
  project_name,
  category,
  assign_name          as handler,
  status,
  min(due_date)         as due_date_paling_awal,
  max(due_date)         as due_date_paling_akhir,
  count(*)              as jumlah_baris_jadwal,
  count(bast_date)       as jumlah_baris_dengan_bast,
  bool_or(incentive_excluded is true) as ada_yang_dikeluarkan
from reminders
where category in ('Konfigurasi', 'Konfigurasi & Training', 'Training')
  and status = 'done'
group by project_name, category, assign_name, status
having count(bast_date) = 0
order by max(due_date) desc;

select
  project_name, category, assign_name as handler,
  max(incentive_value)  as nominal,
  min(due_date)          as due_date_paling_awal,
  max(due_date)          as due_date_paling_akhir,
  count(*)               as jumlah_baris_jadwal
from reminders
where category in ('Konfigurasi', 'Konfigurasi & Training', 'Training')
  and status = 'done'
group by project_name, category, assign_name
having count(bast_date) = 0 and coalesce(max(incentive_value), 0) > 0
order by max(due_date) desc;
