import { urlBoleh } from '@/lib/lisensi/klien';
import { supabase } from '@/lib/supabase/klien';
import type { NotificationItem } from '../../shared';

export async function muatNotifPribadi(idPengguna: string): Promise<NotificationItem[]> {
  const { data } = await supabase.from('notifications')
    .select('id, type, title, body, action_url, ref_id, created_at')
    .eq('user_id', idPengguna).eq('is_read', false)
    .order('created_at', { ascending: false }).limit(30);
  return (data ?? []).filter(n => urlBoleh(n.action_url)).map(n => ({
    id: n.id, type: 'ticket', title: n.title, subtitle: n.body ?? '', time: n.created_at,
    url: n.action_url ?? '/dashboard', internalUrl: n.action_url ?? '', menuTitle: 'Notifikasi',
    refId: n.ref_id ?? undefined,
  }));
}
