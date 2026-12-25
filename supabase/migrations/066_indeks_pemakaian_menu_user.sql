-- Index pemakaian menu per user.

create index if not exists pemakaian_menu_user_id_idx on public.pemakaian_menu (user_id);
