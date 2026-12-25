-- Hari libur piket.

CREATE TABLE IF NOT EXISTS picket_holidays (
  id         UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  date       TEXT        NOT NULL UNIQUE,
  label      TEXT        NOT NULL DEFAULT 'Libur',
  created_by TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_picket_holidays_date ON picket_holidays(date);
