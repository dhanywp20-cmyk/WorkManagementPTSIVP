import type { IncentiveProjectRow } from './calc-tipe';

export type FilterBrand = '' | 'MVI' | 'IVP' | 'BOTH' | 'kosong';
export type FilterMode = '' | 'onsite' | 'remote' | 'kosong';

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
