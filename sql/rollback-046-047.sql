-- Pembatalan migrasi 046 dan 047: nominal kembali ke reminders.incentive_value.
-- Tabel incentive_nominal dibiarkan sebagai cadangan.

DROP TRIGGER IF EXISTS trg_kunci_nominal_reminders ON public.reminders;
DROP FUNCTION IF EXISTS public.kunci_nominal_reminders();

UPDATE public.reminders r
SET incentive_value = n.nominal
FROM public.incentive_nominal n
WHERE n.reminder_id = r.id AND COALESCE(r.incentive_value, 0) = 0;
