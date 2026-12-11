import { satuPerJadwal } from '@/lib/jadwal/sebatch';

export type KunciPeriodeSales = '7' | '30' | '90' | 'semua';
export type Nada = 'telat' | 'tunggu' | 'proses' | 'selesai';
export type JenisPermintaan = 'jadwal' | 'desain' | 'review' | 'tiket';

export const PERIODE_SALES: { kunci: KunciPeriodeSales; label: string }[] = [
  { kunci: '7', label: '7 hari' },
  { kunci: '30', label: '30 hari' },
  { kunci: '90', label: '90 hari' },
  { kunci: 'semua', label: 'Semua' },
];

export interface BarisJadwalSales {
  id: string; batch_id: string | null; project_name: string | null; category: string | null; status: string | null;
  routing_status: string | null; assign_name: string | null; due_date: string | null; due_time: string | null; created_at: string | null;
}
export interface BarisDesainSales {
  id: string; project_name: string | null; status: string | null; routing_status: string | null;
  assign_name: string | null; ivp_assignee: string | null; due_date: string | null; created_at: string | null;
}
export interface BarisReviewSales { id: string; project_name: string | null; review_category: string | null; assign_name: string | null; created_at: string | null }
export interface BarisTiketSales {
  id: string; project_name: string | null; issue_case: string | null; status: string | null; routing_status: string | null;
  assign_name: string | null; date: string | null; created_at: string | null;
}

export interface SumberSales { jadwal: BarisJadwalSales[]; desain: BarisDesainSales[]; review: BarisReviewSales[]; tiket: BarisTiketSales[] }

export interface BarisPermintaan {
  kunci: string; jenis: JenisPermintaan; customer: string; ket: string; status: string; nada: Nada;
  pic: string; tanggal: string; langkah: string;
}

export interface KpiSales {
  jadwal: { total: number; aktif: number; selesai: number };
  desain: { total: number; pending: number; proses: number; selesai: number };
  review: { total: number; demo: number; bast: number };
  tiket: { total: number; aktif: number; selesai: number };
}

export interface AcaraHari { kunci: string; jam: string; jenis: string; customer: string; pic: string; selesai: boolean }
export interface HariJadwalSales { tanggal: string; label: string; acara: AcaraHari[] }

const NAMA_HARI = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];
const NAMA_BULAN = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
const URUT_NADA: Record<Nada, number> = { telat: 0, tunggu: 1, proses: 2, selesai: 3 };
const LANGKAH_RUTE: Record<string, string> = {
  supervisor_assign: 'Menunggu SPV memilih PIC',
  internal_review: 'Menunggu review internal',
  admin_review: 'Menunggu review admin',
};

const tglSaja = (s: string | null) => (s ?? '').slice(0, 10);
const keUtc = (tgl: string) => new Date(`${tgl}T00:00:00Z`);
const selisihHari = (dari: string, ke: string) => Math.round((keUtc(ke).getTime() - keUtc(dari).getTime()) / 86_400_000);

export const fmtTanggal = (tgl: string) => {
  if (!tgl) return '—';
  const d = keUtc(tgl);
  return `${d.getUTCDate()} ${NAMA_BULAN[d.getUTCMonth()]}`;
};

export const geserTanggal = (tgl: string, hari: number) => new Date(keUtc(tgl).getTime() + hari * 86_400_000).toISOString().slice(0, 10);

export function batasPeriode(periode: KunciPeriodeSales, hariIni: string): string {
  return periode === 'semua' ? '' : geserTanggal(hariIni, -(Number(periode) - 1));
}

const dalamPeriode = (tgl: string | null, batas: string) => !batas || tglSaja(tgl) >= batas;
const sedangRute = (r: string | null) => !!r && r in LANGKAH_RUTE;

export function hitungKpiSales(s: SumberSales, batas: string): KpiSales {
  const jadwal = satuPerJadwal(s.jadwal.filter(r => r.status !== 'cancelled' && dalamPeriode(r.created_at, batas)));
  const desain = s.desain.filter(r => dalamPeriode(r.created_at, batas));
  const review = s.review.filter(r => dalamPeriode(r.created_at, batas));
  const tiket = s.tiket.filter(r => dalamPeriode(r.created_at, batas));
  const kategori = (r: BarisReviewSales, kata: string) => (r.review_category ?? '').toLowerCase().includes(kata);
  return {
    jadwal: { total: jadwal.length, aktif: jadwal.filter(r => r.status !== 'done').length, selesai: jadwal.filter(r => r.status === 'done').length },
    desain: {
      total: desain.length,
      pending: desain.filter(r => r.status === 'pending').length,
      proses: desain.filter(r => r.status === 'approved' || r.status === 'in_progress').length,
      selesai: desain.filter(r => r.status === 'completed').length,
    },
    review: { total: review.length, demo: review.filter(r => kategori(r, 'demo')).length, bast: review.filter(r => kategori(r, 'bast')).length },
    tiket: { total: tiket.length, aktif: tiket.filter(r => r.status !== 'Solved').length, selesai: tiket.filter(r => r.status === 'Solved').length },
  };
}

function dariJadwal(r: BarisJadwalSales & { tanggal_akhir: string | null; jumlah_hari: number }, hariIni: string): BarisPermintaan {
  const tgl = tglSaja(r.due_date), akhir = tglSaja(r.tanggal_akhir) || tgl;
  const dasar = { kunci: `j:${r.id}`, jenis: 'jadwal' as const, customer: r.project_name || '—', ket: `Request Schedule · ${r.category ?? 'jadwal'}`, pic: r.assign_name || '—', tanggal: tgl };
  if (r.status === 'done') return { ...dasar, status: 'Selesai', nada: 'selesai', langkah: '—' };
  if (sedangRute(r.routing_status)) return { ...dasar, status: 'Menunggu', nada: 'tunggu', langkah: LANGKAH_RUTE[r.routing_status!] };
  if (akhir && akhir < hariIni) return { ...dasar, status: `Terlambat ${selisihHari(akhir, hariIni)} hari`, nada: 'telat', langkah: 'Belum ditandai selesai oleh PIC' };
  const jam = r.due_time ? ` ${r.due_time.slice(0, 5)}` : '';
  return { ...dasar, status: tgl === hariIni ? 'Hari ini' : 'Dijadwalkan', nada: 'proses', langkah: `Jadwal ${fmtTanggal(tgl)}${jam}${r.jumlah_hari > 1 ? ` (${r.jumlah_hari} hari)` : ''}` };
}

function dariDesain(r: BarisDesainSales, hariIni: string): BarisPermintaan {
  const target = tglSaja(r.due_date);
  const dasar = { kunci: `d:${r.id}`, jenis: 'desain' as const, customer: r.project_name || '—', ket: 'Design Project', pic: r.ivp_assignee || r.assign_name || '—', tanggal: tglSaja(r.created_at) };
  if (r.status === 'completed') return { ...dasar, status: 'Selesai', nada: 'selesai', langkah: '—' };
  if (r.status === 'pending' || sedangRute(r.routing_status)) return { ...dasar, status: 'Menunggu', nada: 'tunggu', langkah: LANGKAH_RUTE[r.routing_status ?? ''] ?? 'Menunggu persetujuan' };
  if (target && target < hariIni) return { ...dasar, status: `Lewat target ${selisihHari(target, hariIni)} hari`, nada: 'telat', langkah: 'Tanyakan progres ke PIC desain' };
  return { ...dasar, status: 'Proses', nada: 'proses', langkah: target ? `Target ${fmtTanggal(target)}` : 'Desain sedang dikerjakan' };
}

function dariTiket(r: BarisTiketSales): BarisPermintaan {
  const dasar = { kunci: `t:${r.id}`, jenis: 'tiket' as const, customer: r.project_name || '—', ket: `Ticket · ${r.issue_case ?? 'troubleshooting'}`, pic: r.assign_name || '—', tanggal: tglSaja(r.date || r.created_at) };
  if (r.status === 'Solved') return { ...dasar, status: 'Solved', nada: 'selesai', langkah: '—' };
  if (sedangRute(r.routing_status)) return { ...dasar, status: 'Menunggu', nada: 'tunggu', langkah: LANGKAH_RUTE[r.routing_status!] };
  if (r.status === 'Overdue') return { ...dasar, status: 'Overdue', nada: 'telat', langkah: 'Tiket melewati batas waktu' };
  return { ...dasar, status: r.status || 'Proses', nada: 'proses', langkah: r.assign_name ? `Ditangani ${r.assign_name}` : 'Menunggu teknisi' };
}

const dariReview = (r: BarisReviewSales): BarisPermintaan => ({
  kunci: `r:${r.id}`, jenis: 'review', customer: r.project_name || '—', ket: `Form Review · ${r.review_category ?? '-'}`,
  status: 'Terkirim', nada: 'selesai', pic: r.assign_name || '—', tanggal: tglSaja(r.created_at), langkah: '—',
});

export function susunPermintaan(s: SumberSales, batas: string, hariIni: string): BarisPermintaan[] {
  const jadwal = satuPerJadwal(s.jadwal.filter(r => r.status !== 'cancelled')).map(r => dariJadwal(r, hariIni));
  const semua = [
    ...jadwal,
    ...s.desain.map(r => dariDesain(r, hariIni)),
    ...s.tiket.map(dariTiket),
    ...s.review.map(dariReview),
  ].filter(b => b.nada !== 'selesai' || dalamPeriode(b.tanggal, batas));
  return semua.sort((a, b) => URUT_NADA[a.nada] - URUT_NADA[b.nada]
    || (a.nada === 'selesai' ? b.tanggal.localeCompare(a.tanggal) : a.tanggal.localeCompare(b.tanggal)));
}

export function hitungNada(daftar: BarisPermintaan[]): Record<Nada, number> {
  const n: Record<Nada, number> = { telat: 0, tunggu: 0, proses: 0, selesai: 0 };
  for (const b of daftar) n[b.nada] += 1;
  return n;
}

export function susunMinggu(jadwal: BarisJadwalSales[], mulai: string): HariJadwalSales[] {
  const hari = Array.from({ length: 7 }, (_, i) => geserTanggal(mulai, i));
  const per = new Map<string, AcaraHari[]>(hari.map(t => [t, []]));
  for (const r of jadwal) {
    const t = tglSaja(r.due_date);
    const isi = per.get(t);
    if (!isi || r.status === 'cancelled') continue;
    isi.push({
      kunci: r.id, jam: r.due_time ? r.due_time.slice(0, 5) : '', jenis: r.category ?? 'Jadwal',
      customer: r.project_name || '—', pic: r.assign_name || '', selesai: r.status === 'done',
    });
  }
  return hari
    .map(t => ({ tanggal: t, label: `${NAMA_HARI[keUtc(t).getUTCDay()]} ${keUtc(t).getUTCDate()}`, acara: (per.get(t) ?? []).sort((a, b) => a.jam.localeCompare(b.jam)) }))
    .filter((h, i) => i < 6 || h.acara.length > 0);
}
