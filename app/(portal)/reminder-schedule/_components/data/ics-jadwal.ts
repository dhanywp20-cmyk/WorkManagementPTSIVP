import { appBaseUrl } from '@/lib/sistem/app-url';
import { buatIcsBanyak, type AcaraKalender } from '@/lib/jadwal/ics';
import { unduhUrl } from '@/lib/dokumen/lembar-cetak';
import type { Reminder } from '../shared';

export const acaraJadwal = (r: Reminder): AcaraKalender => ({
  uid: r.id, judul: `${r.category} - ${r.project_name}`, tanggal: r.due_date, jam: r.due_time,
  lokasi: r.address, url: `${appBaseUrl()}/reminder-schedule?open=${encodeURIComponent(r.id)}`,
  keterangan: [r.assign_name && `PTS: ${r.assign_name}`, r.sales_name && `Sales: ${r.sales_name}`,
    r.pic_name && `PIC: ${r.pic_name}${r.pic_phone ? ` (${r.pic_phone})` : ''}`, r.description].filter(Boolean).join('\n'),
});

export function unduhIcsJadwal(daftar: Reminder[], nama: string) {
  const url = URL.createObjectURL(new Blob([buatIcsBanyak(daftar.map(acaraJadwal))], { type: 'text/calendar;charset=utf-8' }));
  unduhUrl(url, `${nama.replace(/[\\/:*?"<>|]+/g, '').slice(0, 60) || 'jadwal'}.ics`);
  setTimeout(() => URL.revokeObjectURL(url), 60_000);
}
