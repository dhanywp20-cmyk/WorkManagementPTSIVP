-- Pemeriksaan ukuran berkas di Storage. Hanya membaca.

SELECT
  bucket_id                                                   AS bucket,
  COUNT(*)                                                    AS jumlah_berkas,
  pg_size_pretty(SUM((metadata->>'size')::bigint))            AS total_ukuran,
  pg_size_pretty(AVG((metadata->>'size')::bigint)::bigint)    AS rata_rata,
  pg_size_pretty(MAX((metadata->>'size')::bigint))            AS terbesar
FROM storage.objects
WHERE metadata->>'size' IS NOT NULL
GROUP BY bucket_id
ORDER BY SUM((metadata->>'size')::bigint) DESC;

SELECT
  bucket_id                                        AS bucket,
  name                                             AS path,
  pg_size_pretty((metadata->>'size')::bigint)      AS ukuran,
  metadata->>'mimetype'                            AS tipe,
  to_char(created_at, 'DD Mon YYYY')               AS diunggah
FROM storage.objects
WHERE metadata->>'size' IS NOT NULL
ORDER BY (metadata->>'size')::bigint DESC
LIMIT 50;

SELECT
  bucket_id                                        AS bucket,
  name                                             AS path,
  pg_size_pretty((metadata->>'size')::bigint)      AS ukuran,
  to_char(created_at, 'DD Mon YYYY')               AS diunggah
FROM storage.objects
WHERE metadata->>'mimetype' LIKE 'image/%'
  AND (metadata->>'size')::bigint > 1024 * 1024
ORDER BY (metadata->>'size')::bigint DESC;

WITH besar AS (
  SELECT (metadata->>'size')::bigint AS ukuran
  FROM storage.objects
  WHERE metadata->>'mimetype' LIKE 'image/%'
    AND (metadata->>'size')::bigint > 1024 * 1024
)
SELECT
  COUNT(*)                                              AS jumlah_foto_besar,
  pg_size_pretty(SUM(ukuran))                           AS terpakai_sekarang,
  pg_size_pretty(COUNT(*) * 200 * 1024)                 AS perkiraan_setelah_kompres,
  pg_size_pretty(SUM(ukuran) - COUNT(*) * 200 * 1024)   AS potensi_hemat
FROM besar;

SELECT
  o.bucket_id                                      AS bucket,
  o.name                                           AS path,
  pg_size_pretty((o.metadata->>'size')::bigint)    AS ukuran,
  to_char(o.created_at, 'DD Mon YYYY')             AS diunggah
FROM storage.objects o
WHERE
  CASE o.bucket_id
    WHEN 'project-files' THEN
      NOT EXISTS (SELECT 1 FROM project_attachments a WHERE a.file_url LIKE '%' || o.name)
      AND NOT EXISTS (
        SELECT 1 FROM progress_components c
        WHERE c.photo_url LIKE '%' || o.name OR c.photo_thumb_url LIKE '%' || o.name
      )
    WHEN 'movement-files' THEN
      NOT EXISTS (
        SELECT 1 FROM movement_logs m
        WHERE m.foto_surat_url LIKE '%' || o.name OR m.foto_barang_url LIKE '%' || o.name
      )
    WHEN 'review-photos' THEN
      NOT EXISTS (SELECT 1 FROM form_reviews f WHERE f.foto_dokumentasi_url LIKE '%' || o.name)
    WHEN 'reminder-photos' THEN
      NOT EXISTS (SELECT 1 FROM reminders r WHERE r.completion_photo_url LIKE '%' || o.name)
    WHEN 'ticket-photos' THEN
      NOT EXISTS (
        SELECT 1 FROM tickets t
        WHERE t.photo_url LIKE '%' || o.name OR t.file_url LIKE '%' || o.name
      )
      AND NOT EXISTS (
        SELECT 1 FROM activity_logs l
        WHERE l.photo_url LIKE '%' || o.name OR l.file_url LIKE '%' || o.name
      )
    ELSE false
  END
ORDER BY (o.metadata->>'size')::bigint DESC;

SELECT
  bucket_id                                          AS bucket_belum_dipetakan,
  COUNT(*)                                           AS jumlah_berkas,
  pg_size_pretty(SUM((metadata->>'size')::bigint))   AS total_ukuran
FROM storage.objects
WHERE bucket_id NOT IN (
  'project-files', 'movement-files', 'review-photos', 'reminder-photos', 'ticket-photos'
)
GROUP BY bucket_id
ORDER BY SUM((metadata->>'size')::bigint) DESC;

WITH yatim AS (
  SELECT o.bucket_id, (o.metadata->>'size')::bigint AS ukuran
  FROM storage.objects o
  WHERE
    CASE o.bucket_id
      WHEN 'project-files' THEN
        NOT EXISTS (SELECT 1 FROM project_attachments a WHERE a.file_url LIKE '%' || o.name)
        AND NOT EXISTS (
          SELECT 1 FROM progress_components c
          WHERE c.photo_url LIKE '%' || o.name OR c.photo_thumb_url LIKE '%' || o.name
        )
      WHEN 'movement-files' THEN
        NOT EXISTS (
          SELECT 1 FROM movement_logs m
          WHERE m.foto_surat_url LIKE '%' || o.name OR m.foto_barang_url LIKE '%' || o.name
        )
      WHEN 'review-photos' THEN
        NOT EXISTS (SELECT 1 FROM form_reviews f WHERE f.foto_dokumentasi_url LIKE '%' || o.name)
      WHEN 'reminder-photos' THEN
        NOT EXISTS (SELECT 1 FROM reminders r WHERE r.completion_photo_url LIKE '%' || o.name)
      WHEN 'ticket-photos' THEN
        NOT EXISTS (
          SELECT 1 FROM tickets t
          WHERE t.photo_url LIKE '%' || o.name OR t.file_url LIKE '%' || o.name
        )
        AND NOT EXISTS (
          SELECT 1 FROM activity_logs l
          WHERE l.photo_url LIKE '%' || o.name OR l.file_url LIKE '%' || o.name
        )
      ELSE false
    END
)
SELECT
  bucket_id                            AS bucket,
  COUNT(*)                             AS berkas_yatim,
  pg_size_pretty(SUM(ukuran))          AS bisa_direbut
FROM yatim
GROUP BY bucket_id
ORDER BY SUM(ukuran) DESC;
