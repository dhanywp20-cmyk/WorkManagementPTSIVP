-- Routing Sales Internal dan Sales External.

UPDATE users
SET is_internal_sales = TRUE
WHERE role = 'guest'
  AND sales_division = 'MLDS'
  AND is_internal_sales IS DISTINCT FROM TRUE;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'division_ivp_mappings_sales_division_key'
  ) THEN
    ALTER TABLE division_ivp_mappings
      ADD CONSTRAINT division_ivp_mappings_sales_division_key UNIQUE (sales_division);
  END IF;
END $$;
