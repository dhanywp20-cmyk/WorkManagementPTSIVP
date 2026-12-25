-- Index foreign key Tools Team.

create index if not exists tools_pustaka_dibuat_oleh_idx
  on public.tools_pustaka (dibuat_oleh);
create index if not exists tools_template_kategori_ditetapkan_oleh_idx
  on public.tools_template_kategori (ditetapkan_oleh);
