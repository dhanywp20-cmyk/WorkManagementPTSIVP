-- Verifikasi dua langkah (TOTP) per akun.
-- Reset satu akun: DELETE FROM public.user_2fa WHERE user_id = '<id>';

CREATE TABLE IF NOT EXISTS public.user_2fa (
  user_id          uuid PRIMARY KEY REFERENCES public.users(id) ON DELETE CASCADE,
  rahasia          text NOT NULL CHECK (char_length(rahasia) <= 200),
  aktif            boolean NOT NULL DEFAULT false,
  cadangan         text[] NOT NULL DEFAULT '{}',
  langkah_terakhir bigint NOT NULL DEFAULT -1,
  diaktifkan_pada  timestamptz,
  dibuat           timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.user_2fa ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_2fa FORCE ROW LEVEL SECURITY;
REVOKE ALL ON public.user_2fa FROM PUBLIC, anon, authenticated;

DROP POLICY IF EXISTS as_kunci_2fa ON public.app_settings;
CREATE POLICY as_kunci_2fa ON public.app_settings AS RESTRICTIVE FOR ALL TO anon, authenticated
  USING (key <> 'keamanan_2fa') WITH CHECK (key <> 'keamanan_2fa');
