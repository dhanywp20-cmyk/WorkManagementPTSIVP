-- Pembatasan INSERT pada incentive_splits.

DROP POLICY IF EXISTS "anon_insert_only" ON public.incentive_splits;
CREATE POLICY "anon_insert_only" ON public.incentive_splits
  FOR INSERT WITH CHECK (akses_insentif_input());
