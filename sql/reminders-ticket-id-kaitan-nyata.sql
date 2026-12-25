-- Request Schedule: kolom ticket_id.

ALTER TABLE public.reminders
  ADD COLUMN IF NOT EXISTS ticket_id uuid;

COMMENT ON COLUMN public.reminders.ticket_id IS
  'Ticket asal bila reminder ini dibuat otomatis dari Ticketing (status Onsite). Dipakai menutup reminder saat ticketnya Solved.';

UPDATE public.reminders r
   SET ticket_id = (substring(r.notes from 'Ticket ID: ([0-9a-fA-F-]{36})'))::uuid
 WHERE r.ticket_id IS NULL
   AND r.notes ~ 'Ticket ID: [0-9a-fA-F-]{36}';

CREATE INDEX IF NOT EXISTS reminders_ticket_id_idx
  ON public.reminders (ticket_id) WHERE ticket_id IS NOT NULL;

UPDATE public.reminders r
   SET status = 'done'
  FROM public.tickets t
 WHERE t.id = r.ticket_id
   AND r.category = 'Troubleshooting'
   AND r.status <> 'done'
   AND t.status = 'Solved';
