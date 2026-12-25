-- Storage: unggah, ubah, dan hapus berkas wajib login.

DROP POLICY IF EXISTS "Authenticated users can upload" ON storage.objects;
CREATE POLICY "Authenticated users can upload" ON storage.objects
  FOR INSERT WITH CHECK (bucket_id = 'ticket-photos' AND jwt_claim('sub'::text) <> '');

DROP POLICY IF EXISTS "Allow public uploads" ON storage.objects;
CREATE POLICY "Allow public uploads" ON storage.objects
  FOR INSERT WITH CHECK (bucket_id = 'project-files' AND jwt_claim('sub'::text) <> '');

DROP POLICY IF EXISTS "Allow anon upload" ON storage.objects;
CREATE POLICY "Allow anon upload" ON storage.objects
  FOR INSERT WITH CHECK (bucket_id = 'reminder-photos' AND jwt_claim('sub'::text) <> '');

DROP POLICY IF EXISTS "Allow anon update" ON storage.objects;
CREATE POLICY "Allow anon update" ON storage.objects
  FOR UPDATE USING (bucket_id = 'reminder-photos' AND jwt_claim('sub'::text) <> '');

DROP POLICY IF EXISTS "Allow public upload" ON storage.objects;
CREATE POLICY "Allow public upload" ON storage.objects
  FOR INSERT WITH CHECK (bucket_id = 'movement-files' AND jwt_claim('sub'::text) <> '');

DROP POLICY IF EXISTS "Allow public delete" ON storage.objects;
CREATE POLICY "Allow public delete" ON storage.objects
  FOR DELETE USING (bucket_id = 'movement-files' AND jwt_claim('sub'::text) <> '');
