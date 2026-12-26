import { tanggalLokal } from '../umum/tanggal-lokal';
import { bacaPicPiket, type PiketRow } from './inti';
import type { RingkasPiket } from '../kpi/dasbor';

export type BarisPiketMinggu = Partial<Omit<PiketRow, 'day_date'>> & { day_date: string | null; piket_tamu_detail?: { id: string }[] | null };

const HARI_KERJA = ['Sen', 'Sel', 'Rab', 'Kam', 'Jum'];

export function rentangPiket(kini = new Date()): { mulai: string; akhir: string; tanggal: string[] } {
  const hari = kini.getDay();
  const keSenin = hari === 0 ? 1 : hari === 6 ? 2 : 1 - hari;
  const tanggal = HARI_KERJA.map((_, i) => tanggalLokal(new Date(kini.getFullYear(), kini.getMonth(), kini.getDate() + keSenin + i)));
  return { mulai: tanggal[0], akhir: tanggal[4], tanggal };
}

export function susunPiketMinggu(baris: BarisPiketMinggu[], hariLibur: string[], kini = new Date()): RingkasPiket {
  const today = tanggalLokal(kini);
  const libur = new Set(hariLibur);
  const per = new Map(baris.map(b => [b.day_date, b]));
  const minggu = rentangPiket(kini).tanggal.map((tanggal, i) => {
    const pic = libur.has(tanggal) ? null : bacaPicPiket(per.get(tanggal) as Partial<PiketRow> | undefined);
    return { tanggal, label: HARI_KERJA[i], nama: pic?.name || null, tim: pic?.team_type ?? '', libur: libur.has(tanggal), hariIni: tanggal === today };
  });
  const kerja = minggu.filter(h => !h.libur);
  const petugas = minggu.find(h => h.hariIni);
  return {
    hariIni: petugas?.nama ? { nama: petugas.nama, tim: petugas.tim } : null,
    libur: libur.has(today),
    minggu,
    weekFilled: kerja.filter(h => h.nama).length,
    weekTotal: kerja.length,
    kegiatanToday: per.get(today)?.piket_tamu_detail?.length ?? 0,
  };
}
