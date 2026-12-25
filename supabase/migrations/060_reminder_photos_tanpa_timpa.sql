-- reminder-photos tidak dapat ditimpa oleh akun lain.

drop policy if exists "Allow anon update" on storage.objects;
