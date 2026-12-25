-- Tech Note: kategori folder.

ALTER TABLE tech_note_folders
  ADD COLUMN IF NOT EXISTS category TEXT;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'tech_note_folders_category_check'
  ) THEN
    ALTER TABLE tech_note_folders
      ADD CONSTRAINT tech_note_folders_category_check
      CHECK (category IS NULL OR category IN ('display', 'middleware', 'software'));
  END IF;
END $$;

UPDATE tech_note_folders SET category = 'display'
  WHERE category IS NULL AND icon IN ('🖥️', '📺', '🖼️');
UPDATE tech_note_folders SET category = 'middleware'
  WHERE category IS NULL AND icon IN ('🎛️', '🎚️', '🔌');
UPDATE tech_note_folders SET category = 'software'
  WHERE category IS NULL AND icon IN ('💿', '🧩', '⚙️');

COMMENT ON COLUMN tech_note_folders.category IS
  'display | middleware | software — menentukan emoji folder (lihat KATEGORI_FOLDER di app/tech-note/page.tsx)';
