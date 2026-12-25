-- Project Progress: foto bukti dan PIC per komponen.

ALTER TABLE progress_components ADD COLUMN IF NOT EXISTS photo_url TEXT;

ALTER TABLE progress_components ADD COLUMN IF NOT EXISTS photo_thumb_url TEXT;
