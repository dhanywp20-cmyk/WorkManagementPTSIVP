import { sendWA } from '@/lib/wa/inti';
import { createNotification } from '@/lib/notifikasi/dalam-aplikasi';
import { logAudit } from '@/lib/audit/catat';
import type { EfekSamping } from '@/lib/efek/tipe';

export const efekPeramban: EfekSamping = {
  wa: (target, pesan, event) => sendWA(target, pesan, 'reminder_wa', event),
  inApp: p => createNotification(p),
  audit: p => logAudit(p).catch(() => {}),
};
