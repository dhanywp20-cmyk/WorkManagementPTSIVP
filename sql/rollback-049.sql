-- Pembatalan migrasi 049: verifikasi dua langkah nonaktif untuk semua akun.

DROP POLICY IF EXISTS as_kunci_2fa ON public.app_settings;
DELETE FROM public.app_settings WHERE key = 'keamanan_2fa';
DROP TABLE IF EXISTS public.user_2fa;
