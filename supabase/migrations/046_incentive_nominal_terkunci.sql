-- Incentive PTS, tahap 1: nominal dipindahkan ke tabel terkunci.

CREATE TABLE IF NOT EXISTS public.incentive_nominal (
  reminder_id uuid PRIMARY KEY REFERENCES public.reminders(id) ON DELETE CASCADE,
  nominal     numeric NOT NULL DEFAULT 0 CHECK (nominal >= 0),
  diubah_oleh text,
  diubah_pada timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.incentive_nominal ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.incentive_nominal FORCE ROW LEVEL SECURITY;
REVOKE ALL ON public.incentive_nominal FROM PUBLIC, anon, authenticated;

INSERT INTO public.incentive_nominal (reminder_id, nominal, diubah_oleh)
SELECT id, incentive_value, 'migrasi-046'
FROM public.reminders
WHERE COALESCE(incentive_value, 0) > 0
ON CONFLICT (reminder_id) DO NOTHING;

COMMENT ON TABLE public.incentive_nominal IS
  'Nominal total proyek insentif. Terkunci: tanpa kebijakan RLS, hanya service role (/api/incentive/nominal).';
