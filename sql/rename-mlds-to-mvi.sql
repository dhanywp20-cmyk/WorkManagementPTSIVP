-- Nama tim "Team PTS MLDS" menjadi "Team PTS MVI".

UPDATE users SET team_type = 'Team PTS MVI' WHERE team_type = 'Team PTS MLDS';

ALTER TABLE piket_schedules RENAME COLUMN pic_mlds_name TO pic_mvi_name;
ALTER TABLE piket_schedules RENAME COLUMN pic_mlds_id   TO pic_mvi_id;

SELECT count(*) AS user_team_pts_mvi FROM users WHERE team_type = 'Team PTS MVI';
SELECT column_name FROM information_schema.columns
WHERE table_schema='public' AND table_name='piket_schedules' AND column_name IN ('pic_mvi_name','pic_mvi_id');
