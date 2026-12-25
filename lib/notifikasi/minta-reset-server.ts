import type { getAdminClient } from '@/lib/supabase/admin';
import { SARING_PENERIMA_ADMIN } from '@/lib/notifikasi/penerima-admin';
import { EVENT_MINTA_RESET } from './otp-reset';
import { bacaPengaturan, kanalUntuk } from './pengaturan';
import { kirimNotifServer } from './kirim-server';
import { kirimPushKeUser } from './web-push-server';

const JUDUL = '🔑 Permintaan reset password';
const MAKS_AKUN_PER_JAM = 20;

export async function mintaResetKeAdmin(
  db: ReturnType<typeof getAdminClient>,
  pemohon: { id: string; full_name: string | null; username: string; phone_number: string | null },
): Promise<boolean> {
  const { data: terakhir } = await db.from('notifications').select('ref_id')
    .eq('title', JUDUL).gte('created_at', new Date(Date.now() - 3_600_000).toISOString());
  const akun = new Set((terakhir ?? []).map(n => n.ref_id));
  if (akun.has(pemohon.id) || akun.size >= MAKS_AKUN_PER_JAM) return false;

  const { data: admin } = await db.from('users').select('id, phone_number, telegram_chat_id').or(SARING_PENERIMA_ADMIN);
  const tujuan = admin ?? [];
  if (!tujuan.length) return false;

  const nomor = pemohon.phone_number?.trim();
  const isi = `${pemohon.full_name ?? pemohon.username} (${pemohon.username}) lupa password dan minta dibuatkan yang baru. `
    + `Pastikan terlebih dahulu orangnya${nomor ? ` lewat nomor terdaftar ${nomor}` : ''}, lalu ubah di Account Settings.`;
  const { error } = await db.from('notifications').insert(tujuan.map(a => ({
    user_id: a.id, type: 'user', title: JUDUL, body: isi, action_url: 'admin:settings', ref_id: pemohon.id,
    created_by: pemohon.full_name ?? pemohon.username, is_read: false, created_at: new Date().toISOString(),
  })));
  if (error) console.error('[minta-reset] notifikasi in-app gagal:', error.message);
  if (kanalUntuk(EVENT_MINTA_RESET, await bacaPengaturan(true)).includes('in_app')) {
    await kirimPushKeUser(tujuan.map(a => a.id), { title: JUDUL, body: isi, url: '/dashboard' }).catch(() => undefined);
  }
  await kirimNotifServer(tujuan, `*${JUDUL}*\n${isi}`, EVENT_MINTA_RESET);
  return !error;
}
