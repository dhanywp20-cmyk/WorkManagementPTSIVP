import { teksDurasi } from '@/lib/kpi/waktu-tiket';
import { kunciJadwal } from '@/lib/jadwal/sebatch';
import { tenggatTiket, tiketTerbuka, type SetelanTenggat } from '@/lib/tiket/tenggat';
import { tanggalLokal } from '@/lib/umum/tanggal-lokal';
import type { ActionItem, Urgency } from './tipe-agenda';

export interface BarisJadwalSaya { id: string; project_name: string | null; due_date: string | null; batch_id: string | null }

export interface BarisTiketSaya {
  id: string; project_name: string | null; issue_case: string | null; status: string | null; date: string | null; created_at: string | null;
  overdue_settings?: SetelanTenggat[] | SetelanTenggat | null;
}

const JAM_MS = 3_600_000;

export function selisihHari(a: string, b: string): number {
  const [ay, am, ad] = a.split('-').map(Number);
  const [by, bm, bd] = b.split('-').map(Number);
  return Math.round((Date.UTC(by, bm - 1, bd) - Date.UTC(ay, am - 1, ad)) / 86400000);
}

export function tambahHari(base: string, n: number): string {
  const [y, m, d] = base.split('-').map(Number);
  return tanggalLokal(new Date(y, m - 1, d + n));
}

const tglPendek = (s: string) => new Date(`${s}T00:00:00`).toLocaleDateString('id-ID', { day: 'numeric', month: 'short' });

export function agendaJadwal(baris: BarisJadwalSaya[], hari: string, batas: string): ActionItem[] {
  const grup = new Map<string, (BarisJadwalSaya & { due_date: string })[]>();
  for (const r of baris) {
    if (!r.due_date) continue;
    const isi = grup.get(kunciJadwal(r)) ?? [];
    isi.push({ ...r, due_date: r.due_date });
    grup.set(kunciJadwal(r), isi);
  }
  return Array.from(grup.values()).flatMap((isi): ActionItem[] => {
    const urut = [...isi].sort((a, b) => a.due_date.localeCompare(b.due_date));
    const akhir = urut[urut.length - 1].due_date;
    const berikut = urut.find(r => r.due_date >= hari);
    if (berikut && berikut.due_date > batas) return [];
    const diff = selisihHari(hari, berikut?.due_date ?? akhir);
    const lanjut = berikut && akhir > berikut.due_date ? ` · sampai ${tglPendek(akhir)}` : '';
    const urgency: Urgency = diff < 0 ? 'urgent' : diff === 0 ? 'pending' : 'upcoming';
    return [{
      id: `rem-${urut[0].id}`, urgency, icon: '🗓️', title: urut[0].project_name || 'Jadwal',
      subtitle: diff < 0 ? `Jadwal terlambat ${-diff} hari` : `${diff === 0 ? 'Jadwal hari ini' : `${diff} hari lagi`}${lanjut}`,
      menuKey: 'reminder-schedule', url: `/reminder-schedule?open=${(berikut ?? urut[0]).id}`, isToday: diff === 0, date: berikut?.due_date ?? akhir,
    }];
  });
}

export function agendaTiket(baris: BarisTiketSaya[], hari: string, kini = Date.now()): ActionItem[] {
  return baris.filter(t => tiketTerbuka(t.status)).map((t): ActionItem => {
    const setelan = [t.overdue_settings ?? []].flat();
    const tenggat = tenggatTiket(t, setelan)?.getTime();
    const lewat = tenggat !== undefined && kini > tenggat;
    const jarak = tenggat === undefined ? '' : teksDurasi(Math.max(1, Math.round(Math.abs(kini - tenggat) / JAM_MS)));
    return {
      id: `tix-${t.id}`, urgency: lewat ? 'urgent' : 'pending', icon: '🎫', title: t.issue_case || t.project_name || 'Tiket',
      subtitle: lewat ? `Tiket terlambat ${jarak}` : jarak ? `Tiket terbuka · tenggat ${jarak} lagi` : 'Tiket terbuka',
      menuKey: 'ticket-troubleshooting', url: `/ticketing?open=${t.id}`,
      isToday: !lewat && tenggat !== undefined && tanggalLokal(new Date(tenggat)) === hari, date: t.date,
    };
  });
}

const PERINGKAT: Record<Urgency, number> = { urgent: 0, pending: 1, upcoming: 2 };

export function kelompokkanAgenda(item: ActionItem[]): { aksi: ActionItem[]; hariIni: ActionItem[]; nanti: ActionItem[] } {
  const perTanggal = (a: ActionItem, b: ActionItem) => (a.date ?? '').localeCompare(b.date ?? '');
  return {
    aksi: item.filter(i => i.urgency === 'urgent' || (i.urgency === 'pending' && !i.isToday)).sort((a, b) => PERINGKAT[a.urgency] - PERINGKAT[b.urgency] || perTanggal(a, b)),
    hariIni: item.filter(i => i.isToday && i.urgency !== 'urgent'),
    nanti: item.filter(i => !i.isToday && i.urgency === 'upcoming').sort(perTanggal),
  };
}
