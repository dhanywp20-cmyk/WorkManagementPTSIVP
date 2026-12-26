import { keadaanJadwal } from '../checklist/inti';
import { kunciJadwal } from '../jadwal/sebatch';
import { median } from '../kpi/waktu-tiket';
import { jamPenyelesaian, msSelesai, msStempel, tiketDihitung, tiketLewatTenggat, tiketTerbuka } from '../tiket/tenggat';
import { tanggalLokal } from '../umum/tanggal-lokal';
import { belumDinilai, setelanTenggat, type DataSales, type DesainSales, type JadwalSales, type TiketSales } from './data';

export interface GrupJadwal { baris: JadwalSales[]; keadaan: 'aktif' | 'selesai' | 'batal'; mulai: string | null; akhir: string | null }

const berurut = (tanggal: (string | null)[]) => tanggal.filter((t): t is string => !!t).map(t => t.slice(0, 10)).sort();

export function grupJadwal(jadwal: JadwalSales[]): GrupJadwal[] {
  const grup = new Map<string, JadwalSales[]>();
  for (const r of jadwal) grup.set(kunciJadwal(r), [...(grup.get(kunciJadwal(r)) ?? []), r]);
  return Array.from(grup.values(), (baris): GrupJadwal => {
    const aktif = baris.filter(r => r.status !== 'done' && r.status !== 'cancelled');
    const keadaan = aktif.length ? 'aktif' : baris.some(r => r.status === 'done') ? 'selesai' : 'batal';
    const tanggal = berurut((aktif.length ? aktif : baris).map(r => r.due_date));
    return { baris, keadaan, mulai: tanggal[0] ?? null, akhir: tanggal[tanggal.length - 1] ?? null };
  });
}

export const jadwalLewat = (g: GrupJadwal, hari: string) => g.keadaan === 'aktif' && !!g.akhir && g.akhir < hari;

export const tiketTelat = (t: TiketSales, kini: number) => tiketTerbuka(t.status) && tiketLewatTenggat(t, setelanTenggat(t), kini);

const DESAIN_DIPROSES = ['approved', 'in_progress'];
export const desainTerbuka = (d: DesainSales) => d.status === 'pending' || DESAIN_DIPROSES.includes(d.status ?? '');

export interface AngkaSales {
  jadwal: { total: number; aktif: number; lewat: number; selesai: number };
  desain: { total: number; pending: number; proses: number; selesai: number };
  review: { total: number; belum: number; demo: number; bast: number };
  tiket: { total: number; terbuka: number; telat: number; selesai: number };
  proyek: { total: number; berjalan: number; terlambat: number; selesai: number };
}

export function hitungAngkaSales(data: DataSales, hari: string, kini = Date.now()): AngkaSales {
  const jadwal = grupJadwal(data.jadwal).filter(g => g.keadaan !== 'batal');
  const tiket = data.tiket.filter(t => tiketDihitung(t.status));
  const pending = data.desain.filter(d => d.status === 'pending').length;
  const proses = data.desain.filter(d => DESAIN_DIPROSES.includes(d.status ?? '')).length;
  const desainSelesai = data.desain.filter(d => d.status === 'completed').length;
  const kategori = (kata: string) => data.review.filter(r => (r.review_category ?? '').toLowerCase().includes(kata)).length;
  const berjalan = data.proyek.filter(p => p.status !== 'done');
  return {
    jadwal: {
      total: jadwal.length, aktif: jadwal.filter(g => g.keadaan === 'aktif').length,
      lewat: jadwal.filter(g => jadwalLewat(g, hari)).length, selesai: jadwal.filter(g => g.keadaan === 'selesai').length,
    },
    desain: { total: pending + proses + desainSelesai, pending, proses, selesai: desainSelesai },
    review: { total: data.review.length, belum: data.review.filter(belumDinilai).length, demo: kategori('demo'), bast: kategori('bast') },
    tiket: {
      total: tiket.length, terbuka: tiket.filter(t => tiketTerbuka(t.status)).length,
      telat: tiket.filter(t => tiketTelat(t, kini)).length, selesai: tiket.filter(t => t.status === 'Solved').length,
    },
    proyek: {
      total: data.proyek.length, berjalan: berjalan.length,
      terlambat: berjalan.filter(p => keadaanJadwal(p.target_date, false, hari).keadaan === 'terlambat').length,
      selesai: data.proyek.length - berjalan.length,
    },
  };
}

export interface BulanSales { kunci: string; label: string; jadwal: number; desain: number; tiket: number; total: number }
export interface AktivitasSales { bulan: BulanSales[]; total: number; medianTiketJam: number | null; tiketSelesai: number }

const bulanDari = (stempel: string | null | undefined): string => {
  const ms = stempel ? msStempel(stempel) : NaN;
  return Number.isFinite(ms) ? tanggalLokal(new Date(ms)).slice(0, 7) : '';
};

export function aktivitasBulanan(data: DataSales, hari: string, jumlahBulan = 6): AktivitasSales {
  const [tahun, bulanKini] = hari.split('-').map(Number);
  const bulan = Array.from({ length: jumlahBulan }, (_, i): BulanSales => {
    const awal = new Date(tahun, bulanKini - jumlahBulan + i, 1);
    return { kunci: tanggalLokal(awal).slice(0, 7), label: awal.toLocaleDateString('id-ID', { month: 'short' }), jadwal: 0, desain: 0, tiket: 0, total: 0 };
  });
  const peta = new Map(bulan.map(b => [b.kunci, b]));
  const catat = (kunci: string, jenis: 'jadwal' | 'desain' | 'tiket') => {
    const b = peta.get(kunci);
    if (b) { b[jenis] += 1; b.total += 1; }
  };
  for (const g of grupJadwal(data.jadwal)) if (g.keadaan !== 'batal') catat((berurut(g.baris.map(r => r.due_date))[0] ?? '').slice(0, 7), 'jadwal');
  for (const d of data.desain) if (desainTerbuka(d) || d.status === 'completed') catat(bulanDari(d.created_at), 'desain');
  for (const t of data.tiket) if (tiketDihitung(t.status)) catat(bulanDari(t.created_at), 'tiket');

  const jam = data.tiket.flatMap(t => {
    const selesai = msSelesai(t), lama = jamPenyelesaian(t);
    return selesai !== null && lama !== null && peta.has(tanggalLokal(new Date(selesai)).slice(0, 7)) ? [lama] : [];
  });
  return { bulan, total: bulan.reduce((n, b) => n + b.total, 0), medianTiketJam: median(jam), tiketSelesai: jam.length };
}
