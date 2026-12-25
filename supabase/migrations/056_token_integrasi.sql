-- Token integrasi pribadi.
-- Cabut: UPDATE public.token_integrasi SET dicabut = now() WHERE user_id = '<id>';

CREATE TABLE IF NOT EXISTS public.token_integrasi (
  id                uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id           uuid NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  nama              text NOT NULL CHECK (char_length(nama) BETWEEN 1 AND 60),
  token_hash        text NOT NULL UNIQUE CHECK (char_length(token_hash) = 64),
  akhiran           text NOT NULL CHECK (char_length(akhiran) = 4),
  cakupan           text[] NOT NULL DEFAULT '{baca}' CHECK (cakupan <@ ARRAY['baca', 'tulis']::text[]),
  dibuat            timestamptz NOT NULL DEFAULT now(),
  terakhir_dipakai  timestamptz,
  dicabut           timestamptz
);

CREATE INDEX IF NOT EXISTS token_integrasi_user_idx ON public.token_integrasi (user_id);

ALTER TABLE public.token_integrasi ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.token_integrasi FORCE ROW LEVEL SECURITY;
REVOKE ALL ON public.token_integrasi FROM PUBLIC, anon, authenticated;
