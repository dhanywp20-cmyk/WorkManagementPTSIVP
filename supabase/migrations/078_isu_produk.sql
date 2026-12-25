-- Issue Log: produk terkait.

alter table public.isu_log add column if not exists produk text not null default '';
