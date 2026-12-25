import { kirimNotifServer } from '@/lib/notifikasi/kirim-server';
import { kirimPushKeUser } from '@/lib/notifikasi/web-push-server';
import type { CatatanBriefing, ItemBriefing } from './catatan';
import type { PenggunaBriefing } from './pengguna';
import { labelTanggal } from './waktu';

function susunPesan(nama: string, items: ItemBriefing[], tambahan: string[], hariIni: string): string {
  const jumlahTerlambat = items.filter(i => i.terlambat).length;
  const tglJudul = new Date(hariIni + 'T00:00:00').toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long' });
  return (
      `*Briefing Pagi - ${tglJudul}*\n` +
      (items.length
        ? `Halo ${nama}, ada ${items.length} hal yang perlu perhatian` +
          (jumlahTerlambat ? ` - *${jumlahTerlambat} sudah lewat tenggat*` : '') + `:\n\n` +
          items.map(i => `${i.terlambat ? '🔴' : '•'} ${i.label}\n   _${labelTanggal(i.tanggal)}_`).join('\n')
        : `Halo ${nama}.`) +
      (tambahan.length ? `\n\n${tambahan.join('\n\n')}` : '') +
      `\n\nBuka Work Management untuk menindaklanjuti.`
  );
}

function ringkasan(items: ItemBriefing[], tambahan: string[]): string {
  if (!items.length) return (tambahan[0] ?? '').replace(/\*/g, '').slice(0, 140);
  const jumlahTerlambat = items.filter(i => i.terlambat).length;
  return `${items.length} hal perlu perhatian${jumlahTerlambat ? `, ${jumlahTerlambat} lewat tenggat` : ''}: ${items[0].label}`;
}

export async function kirimBriefing(catatan: CatatanBriefing, daftarUser: PenggunaBriefing[], hariIni: string) {
  const perNama = new Map(daftarUser.map(u => [u.full_name!, u]));
  const hasil = { terkirim: 0, gagal: 0, tanpaNomor: 0, push: 0, telegram: 0 };

  for (const nama of catatan.penerima()) {
    const u = perNama.get(nama);
    const items = catatan.perOrang.get(nama) ?? [];
    const tambahan = catatan.blok.get(nama) ?? [];

    items.sort((a, b) =>
      (a.terlambat === b.terlambat ? 0 : a.terlambat ? -1 : 1) || a.tanggal.localeCompare(b.tanggal));

    if (!u?.phone_number) hasil.tanpaNomor++;
    if (!u) continue;

    try {
      await kirimPushKeUser([u.id], { title: 'Briefing pagi', body: ringkasan(items, tambahan), url: '/dashboard' });
      hasil.push++;
    } catch {  }

    const perluWA = items.some(i => !i.ringan) || tambahan.length > 0;
    const h = await kirimNotifServer(
      [{ telegram_chat_id: u.telegram_chat_id, phone_number: perluWA ? u.phone_number : null }],
      susunPesan(nama, items, tambahan, hariIni), 'system.digest',
    );
    hasil.terkirim += h.whatsapp; hasil.telegram += h.telegram; hasil.gagal += h.gagal;
  }
  return hasil;
}
