import type { NotifPayload } from '@/lib/notifikasi/dalam-aplikasi';
import type { AuditPayload } from '@/lib/audit/catat';

export interface EfekSamping {
  wa(target: string, pesan: string, event?: string): Promise<{ ok: boolean; reason?: string }>;
  inApp(p: NotifPayload): Promise<void>;
  audit(p: AuditPayload): Promise<void>;
}

export interface Pelaku {
  id: string;
  username: string;
  full_name: string;
}
