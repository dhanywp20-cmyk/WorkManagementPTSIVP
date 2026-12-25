-- Project Progress: empat status komponen.

UPDATE progress_components SET state = 'progress' WHERE state = 'warning';
UPDATE progress_components SET state = 'stuck'    WHERE state = 'blocked';

UPDATE progress_components
   SET state = 'pending'
 WHERE state NOT IN ('done', 'progress', 'pending', 'stuck');

ALTER TABLE progress_components DROP CONSTRAINT IF EXISTS progress_components_state_check;
ALTER TABLE progress_components
  ADD CONSTRAINT progress_components_state_check
  CHECK (state IN ('done', 'progress', 'pending', 'stuck'));

ALTER TABLE progress_components ALTER COLUMN state SET DEFAULT 'pending';
