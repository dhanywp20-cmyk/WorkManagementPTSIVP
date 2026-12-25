-- Batas ukuran berkas per bucket.

update storage.buckets
   set file_size_limit = 26214400
 where id in ('project-files', 'ticket-photos', 'reminder-photos', 'movement-files', 'review-photos', 'reports')
   and file_size_limit is null;
