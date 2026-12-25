-- Penghapusan trigger WhatsApp lama.

DROP TRIGGER IF EXISTS on_ticket_assigned ON public.tickets;
DROP FUNCTION IF EXISTS public.handle_ticket_assignment();

DROP FUNCTION IF EXISTS public.check_pending_tickets();

CREATE INDEX IF NOT EXISTS checklist_riwayat_item_id_idx ON public.checklist_riwayat (item_id);
CREATE INDEX IF NOT EXISTS request_desain_ruang_dilampirkan_oleh_idx ON public.request_desain_ruang (dilampirkan_oleh);
CREATE INDEX IF NOT EXISTS request_desain_ruang_versi_id_idx ON public.request_desain_ruang (versi_id);
CREATE INDEX IF NOT EXISTS tools_led_simpan_dibuat_oleh_idx ON public.tools_led_simpan (dibuat_oleh);

SELECT 'trigger on_ticket_assigned' AS cek, count(*) AS sisa
  FROM pg_trigger WHERE tgname = 'on_ticket_assigned'
UNION ALL
SELECT 'fungsi berisi JWT / fonnte langsung', count(*)
  FROM pg_proc p JOIN pg_namespace n ON n.oid = p.pronamespace
 WHERE n.nspname = 'public'
   AND (p.prosrc ~ 'eyJ[A-Za-z0-9_-]{20,}' OR p.prosrc ILIKE '%api.fonnte.com%');
