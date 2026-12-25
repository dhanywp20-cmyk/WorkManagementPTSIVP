-- Pembatalan migrasi 041: merek-files hanya menerima gambar.

update storage.buckets
set allowed_mime_types = array['image/png','image/jpeg','image/webp','image/svg+xml','image/gif']
where id = 'merek-files';
