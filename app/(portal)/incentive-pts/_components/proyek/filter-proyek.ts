import { SERI, WARNA, NETRAL } from '@/lib/tampilan/token';
import type { IncentiveProjectRow } from '../perhitungan/tipe';

export type KunciBrand = 'MVI' | 'IVP' | 'BOTH' | 'kosong';
export type KunciMode = 'onsite' | 'remote' | 'kosong';
export type StatusInsentif = 'nominal' | 'tahapan' | 'berjalan' | 'selesai';

export interface FilterProyek {
  brand: KunciBrand[];
  mode: KunciMode[];
  tahun: number[];
  status: StatusInsentif[];
}

export const FILTER_KOSONG: FilterProyek = { brand: [], mode: [], tahun: [], status: [] };

export function adaFilterProyek(f: FilterProyek): boolean {
  return f.brand.length + f.mode.length + f.tahun.length + f.status.length > 0;
}

export function labelTahunFilter(tahun: number[]): string {
  return tahun.length ? `Tahun Project ${[...tahun].sort((a, b) => a - b).join(', ')}` : 'semua tahun';
}

export const LABEL_BRAND: Record<KunciBrand, string> = {
  MVI: 'MVI', IVP: 'IVP', BOTH: 'Kedua Brand', kosong: 'Brand belum diisi',
};
export const LABEL_MODE: Record<KunciMode, string> = {
  onsite: 'Onsite', remote: 'Remote', kosong: 'Mode belum diisi',
};
export const LABEL_STATUS: Record<StatusInsentif, string> = {
  nominal: 'Belum isi nominal', tahapan: 'Belum ada tahapan', berjalan: 'Tahapan berjalan', selesai: 'Tahapan selesai',
};

const WARNA_BRAND: Record<KunciBrand, string> = { MVI: SERI[1], IVP: SERI[0], BOTH: SERI[6], kosong: NETRAL.tinta3 };
const WARNA_MODE: Record<KunciMode, string> = { onsite: SERI[2], remote: SERI[3], kosong: NETRAL.tinta3 };
const WARNA_STATUS: Record<StatusInsentif, string> = {
  nominal: WARNA.awas.utama, tahapan: WARNA.info.utama, berjalan: SERI[6], selesai: WARNA.berhasil.utama,
};

export function kunciBrand(b: string | null | undefined): KunciBrand {
  return b === 'MVI' || b === 'IVP' || b === 'BOTH' ? b : 'kosong';
}

export function kunciMode(m: string | null | undefined): KunciMode {
  return m === 'onsite' || m === 'remote' ? m : 'kosong';
}

export function tahunProyek(p: Pick<IncentiveProjectRow, 'due_date' | 'bast_date'>): number | null {
  const t = p.due_date || p.bast_date;
  if (!t) return null;
  const y = new Date(t).getFullYear();
  return Number.isFinite(y) ? y : null;
}

export function statusInsentif(p: Pick<IncentiveProjectRow, 'incentive_value'>, tahapan: { status: string }[]): StatusInsentif {
  if (!((p.incentive_value || 0) > 0)) return 'nominal';
  if (tahapan.length === 0) return 'tahapan';
  return tahapan.some(t => t.status === 'pending') ? 'berjalan' : 'selesai';
}

export function lolosFilter(
  p: IncentiveProjectRow, f: FilterProyek, status: StatusInsentif, kecuali?: keyof FilterProyek,
): boolean {
  if (kecuali !== 'brand' && f.brand.length && !f.brand.includes(kunciBrand(p.brand))) return false;
  if (kecuali !== 'mode' && f.mode.length && !f.mode.includes(kunciMode(p.mode_penyelesaian))) return false;
  if (kecuali !== 'tahun' && f.tahun.length && !f.tahun.includes(tahunProyek(p) ?? -1)) return false;
  if (kecuali !== 'status' && f.status.length && !f.status.includes(status)) return false;
  return true;
}

export interface IrisanPie { label: string; value: number; color: string; kunci: string }

function hitung<K extends string>(kunci: K[], label: Record<K, string>, warna: Record<K, string>, nilai: K[]): IrisanPie[] {
  return kunci
    .map(k => ({ kunci: k, label: label[k], color: warna[k], value: nilai.filter(n => n === k).length }))
    .filter(i => i.value > 0);
}

export function ringkasanPie(
  proyek: IncentiveProjectRow[], f: FilterProyek, statusDari: (p: IncentiveProjectRow) => StatusInsentif,
): { brand: IrisanPie[]; mode: IrisanPie[]; tahun: IrisanPie[]; status: IrisanPie[] } {
  const lolos = (k: keyof FilterProyek) => proyek.filter(p => lolosFilter(p, f, statusDari(p), k));
  const tahunList = lolos('tahun').map(p => String(tahunProyek(p) ?? 'Tanpa tahun'));
  const tahunUnik = [...new Set(tahunList)].sort((a, b) => b.localeCompare(a));
  return {
    brand: hitung(['IVP', 'MVI', 'BOTH', 'kosong'], LABEL_BRAND, WARNA_BRAND, lolos('brand').map(p => kunciBrand(p.brand))),
    mode: hitung(['onsite', 'remote', 'kosong'], LABEL_MODE, WARNA_MODE, lolos('mode').map(p => kunciMode(p.mode_penyelesaian))),
    tahun: tahunUnik.map((t, i) => ({
      kunci: t, label: t === 'Tanpa tahun' ? t : `Tahun ${t}`, color: t === 'Tanpa tahun' ? NETRAL.tinta3 : SERI[i % SERI.length],
      value: tahunList.filter(x => x === t).length,
    })),
    status: hitung(['nominal', 'tahapan', 'berjalan', 'selesai'], LABEL_STATUS, WARNA_STATUS, lolos('status').map(statusDari)),
  };
}
