import { kirimWA } from '@/lib/wa/kirim-server';
import { bacaPengaturan, kanalUntuk, type Kanal } from './pengaturan';
import { normalkanNomor } from './telegram-pribadi';
import { kirimTelegramKeChat } from './telegram-server';

export interface TujuanNotif {
  phone_number?: string | null;
  telegram_chat_id?: string | null;
}

export interface HasilNotif { whatsapp: number; telegram: number; gagal: number }

export const tanpaFormatWA = (pesan: string) =>
  pesan.replace(/\*/g, '').replace(/(^|\s)_([^_\n]+)_(?=\s|$)/gm, '$1$2');

const unik = (nilai: (string | null | undefined)[], kunci: (v: string) => string) =>
  [...new Map(nilai.map(v => (v ?? '').trim()).filter(kunci).map(v => [kunci(v), v])).values()];

export async function kirimNotifServer(tujuan: TujuanNotif[], pesan: string, event: string, hanya?: Kanal[]): Promise<HasilNotif> {
  const kanal = kanalUntuk(event, await bacaPengaturan()).filter(k => !hanya || hanya.includes(k));
  const nomor = kanal.includes('whatsapp') ? unik(tujuan.map(t => t.phone_number), normalkanNomor) : [];
  const chat = kanal.includes('telegram') ? unik(tujuan.map(t => t.telegram_chat_id), v => v) : [];
  const kirim = async (lewat: 'whatsapp' | 'telegram', tugas: Promise<{ ok: boolean; alasan?: string }>) => {
    const h = await tugas.catch(() => ({ ok: false, alasan: 'galat jaringan' }));
    if (!h.ok) console.error(`[notif-server] ${event} lewat ${lewat} gagal: ${h.alasan ?? 'tanpa alasan'}`);
    return { lewat, ok: h.ok };
  };
  const hasil = await Promise.all([
    ...nomor.map(n => kirim('whatsapp', kirimWA(n, pesan))),
    ...chat.map(c => kirim('telegram', kirimTelegramKeChat(c, tanpaFormatWA(pesan)))),
  ]);
  const jumlah = (lewat: string) => hasil.filter(h => h.ok && h.lewat === lewat).length;
  return { whatsapp: jumlah('whatsapp'), telegram: jumlah('telegram'), gagal: hasil.filter(h => !h.ok).length };
}
