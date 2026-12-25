-- Gambar latar untuk halaman share.

alter table public.checklist_proyek add column if not exists share_latar text;
alter table public.isu_grup add column if not exists share_latar text;
