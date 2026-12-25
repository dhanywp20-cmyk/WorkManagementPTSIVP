import { createHmac } from 'crypto';
import { bacaRahasia } from '@/lib/auth/rahasia-server';
import { getAdminClient } from '@/lib/supabase/admin';
import { bacaPengaturan } from '@/lib/notifikasi/pengaturan';
import { BATAS_KIRIM_MS } from '@/lib/notifikasi/batas-kirim';
import { normalkanNomor } from '@/lib/notifikasi/telegram-pribadi';

export function kodeHubungTelegram(userId: string, tokenBot: string): string {
  return createHmac('sha256', tokenBot).update(`hubung-telegram:${userId}`).digest('base64url');
}

export async function kirimTelegramKeChat(chatId: string, pesan: string): Promise<{ ok: boolean; alasan?: string }> {
  const token = await bacaRahasia('telegram.bot_token');
  if (!token) return { ok: false, alasan: 'token bot Telegram belum diisi' };
  try {
    const r = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ chat_id: chatId, text: pesan.trim() }), signal: AbortSignal.timeout(BATAS_KIRIM_MS),
    });
    const j = await r.json() as { ok?: boolean; description?: string };
    return j?.ok ? { ok: true } : { ok: false, alasan: j?.description ?? 'Telegram menolak pesan.' };
  } catch {
    return { ok: false, alasan: 'tidak bisa menghubungi api.telegram.org' };
  }
}

export async function kirimTelegramKeNomorServer(nomor: string, pesan: string): Promise<{ ok: boolean; alasan?: string }> {
  const kunci = normalkanNomor(nomor);
  if (!kunci || !pesan.trim()) return { ok: false, alasan: 'nomor/pesan kosong' };
  try {
    const p = await bacaPengaturan();
    if (!p.aktif.telegram) return { ok: false, alasan: 'kanal Telegram nonaktif di Admin Panel' };
    const { data, error } = await getAdminClient().from('users')
      .select('phone_number, telegram_chat_id').not('telegram_chat_id', 'is', null);
    if (error) return { ok: false, alasan: error.message };
    const chatId = ((data ?? []) as { phone_number: string | null; telegram_chat_id: string | null }[])
      .find(u => normalkanNomor(u.phone_number) === kunci)?.telegram_chat_id;
    if (!chatId) return { ok: false, alasan: 'nomor ini belum menghubungkan Telegram' };
    return await kirimTelegramKeChat(chatId, pesan);
  } catch (e) {
    return { ok: false, alasan: e instanceof Error ? e.message : String(e) };
  }
}
