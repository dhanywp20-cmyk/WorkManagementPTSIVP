-- Pengetatan keamanan 2026-10-30.

update public.user_credentials
   set password_hash = extensions.crypt(password_hash, extensions.gen_salt('bf', 12)),
       algorithm = 'bcrypt'
 where not (password_hash like '$2a$%' or password_hash like '$2b$%');

drop policy if exists "review_photos_tambah" on storage.objects;
create policy "review_photos_tambah" on storage.objects for insert
  with check (bucket_id = 'review-photos' and public.jwt_claim('sub') <> '');

drop policy if exists "Allow public delete" on storage.objects;

drop policy if exists "al_baca" on public.activity_logs;
create policy "al_baca" on public.activity_logs for select to anon, authenticated
  using (
    public.jwt_claim('sub') <> ''
    and (public.lingkup_semua() or exists (select 1 from public.tickets t where t.id = activity_logs.ticket_id))
  );
