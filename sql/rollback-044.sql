-- Pembatalan migrasi 044.

drop function if exists public.bersihkan_gambar_desain();
drop table if exists public.tools_gambar_desain;
