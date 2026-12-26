-- Pembatalan migrasi 090: catatan audit Incentive kembali terbaca oleh semua akun tim.

DROP POLICY IF EXISTS audit_trail_insentif_terbatas ON public.audit_trail;
