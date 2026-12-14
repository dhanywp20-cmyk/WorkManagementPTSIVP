import { SERI, WARNA, NETRAL } from '@/lib/desain';
import type { IncentiveProjectRow } from './calc-tipe';

export type FilterBrand = '' | 'MVI' | 'IVP' | 'BOTH' | 'kosong';
export type FilterMode = '' | 'onsite' | 'remote' | 'kosong';
export type StatusInsentif = 'nominal' | 'tahapan' | 'berjalan' | 'selesai';
export type FilterStatus = '' | StatusInsentif;

export interface FilterProyek {
  brand: FilterBrand;
  mode: FilterMode;
  tahun: number | null;
  status: FilterStatus;
}

export const LABEL_BRAND: Record<Exclude<FilterBrand, ''>, string> = {
  MVI: 'MVI', IVP: 'IVP', BOTH: 'Kedua Brand', kosong: 'Brand belum diisi',
};
export const LABEL_MODE: Record<Exclude<FilterMode, ''>, string> = {
  onsite: 'Onsite', remote: 'Remote', kosong: 'Mode belum diisi',
};
export const LABEL_STATUS: Record<StatusInsentif, string> = {
  nominal: 'Belum isi nominal', tahapan: 'Belum ada tahapan', berjalan: 'Tahapan berjalan', selesai: 'Tahapan selesai',
};

const WARNA_BRAND: Record<Exclude<FilterBrand, ''>, string> = { MVI: SERI[1], IVP: SERI[0], BOTH: SERI[6], kosong: NETRAL.tinta3 };
const WARNA_MODE: Record<Exclude<FilterMode, ''>, string> = { onsite: SERI[2], remote: SERI[3], kosong: NETRAL.tinta3 };
const WARNA_STATUS: Record<StatusInsentif, string> = {
  nominal: WARNA.awas.utama, tahapan: WARNA.info.utama, berjalan: SERI[6], selesai: WARNA.berhasil.utama,
};

export function cocokBrand(brand: string | null | undefined, f: FilterBrand): boolean {
  if (!f) return true;
  if (f === 'kosong') return !brand;
  if (f === 'BOTH') return brand === 'BOTH';
  return brand === f || brand === 'BOTH';
}

export function cocokMode(mode: string | null | undefined, f: FilterMode): boolean {
  if (!f) return true;
  if (f === 'kosong') return !mode;
  return mode === f;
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
  if (kecuali !== 'brand' && !cocokBrand(p.brand, f.brand)) return false;
  if (kecuali !== 'mode' && !cocokMode(p.mode_penyelesaian, f.mode)) return false;
  if (kecuali !== 'tahun' && f.tahun != null && tahunProyek(p) !== f.tahun) return false;
  if (kecuali !== 'status' && f.status && status !== f.status) return false;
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
  const brandDari = (b: string | null | undefined): Exclude<FilterBrand, ''> =>
    b === 'MVI' || b === 'IVP' || b === 'BOTH' ? b : 'kosong';
  const modeDari = (m: string | null | undefined): Exclude<FilterMode, ''> =>
    m === 'onsite' || m === 'remote' ? m : 'kosong';
  const tahunList = lolos('tahun').map(p => String(tahunProyek(p) ?? 'Tanpa tahun'));
  const tahunUnik = [...new Set(tahunList)].sort((a, b) => b.localeCompare(a));
  return {
    brand: hitung(['IVP', 'MVI', 'BOTH', 'kosong'], LABEL_BRAND, WARNA_BRAND, lolos('brand').map(p => brandDari(p.brand))),
    mode: hitung(['onsite', 'remote', 'kosong'], LABEL_MODE, WARNA_MODE, lolos('mode').map(p => modeDari(p.mode_penyelesaian))),
    tahun: tahunUnik.map((t, i) => ({
      kunci: t, label: t === 'Tanpa tahun' ? t : `Tahun ${t}`, color: t === 'Tanpa tahun' ? NETRAL.tinta3 : SERI[i % SERI.length],
      value: tahunList.filter(x => x === t).length,
    })),
    status: hitung(['nominal', 'tahapan', 'berjalan', 'selesai'], LABEL_STATUS, WARNA_STATUS, lolos('status').map(statusDari)),
  };
}
