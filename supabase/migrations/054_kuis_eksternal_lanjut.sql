-- Kelas Eksternal: data peserta, gambar soal, dan jeda Kuis Live.

ALTER TABLE public.lc_eks_kelas
  ADD COLUMN IF NOT EXISTS isian_peserta text NOT NULL DEFAULT 'nama',
  ADD COLUMN IF NOT EXISTS live_jeda_pada timestamptz;
DO $$ BEGIN
  ALTER TABLE public.lc_eks_kelas ADD CONSTRAINT lc_eks_kelas_isian_peserta_check CHECK (isian_peserta IN ('nama', 'instansi', 'kontak'));
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

ALTER TABLE public.lc_eks_peserta
  ADD COLUMN IF NOT EXISTS instansi text,
  ADD COLUMN IF NOT EXISTS kontak text,
  ADD COLUMN IF NOT EXISTS izin_kontak boolean NOT NULL DEFAULT false;
DO $$ BEGIN
  ALTER TABLE public.lc_eks_peserta ADD CONSTRAINT lc_eks_peserta_instansi_check CHECK (instansi IS NULL OR char_length(instansi) BETWEEN 2 AND 120);
EXCEPTION WHEN duplicate_object THEN NULL; END $$;
DO $$ BEGIN
  ALTER TABLE public.lc_eks_peserta ADD CONSTRAINT lc_eks_peserta_kontak_check CHECK (kontak IS NULL OR char_length(kontak) BETWEEN 5 AND 120);
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

ALTER TABLE public.lc_questions
  ADD COLUMN IF NOT EXISTS gambar_url text;
DO $$ BEGIN
  ALTER TABLE public.lc_questions ADD CONSTRAINT lc_questions_gambar_url_check CHECK (gambar_url IS NULL OR char_length(gambar_url) <= 400);
EXCEPTION WHEN duplicate_object THEN NULL; END $$;
