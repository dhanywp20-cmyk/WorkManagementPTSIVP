import { bolehLihatBrand } from '@/lib/incentive/nominal';
import type { IncentiveProjectRow } from '../perhitungan/tipe';

export type BrandEkspor = 'semua' | 'MVI' | 'IVP';
export type IsiEkspor = 'semua' | 'tahapan';
export interface PilihanEkspor { tahun: number | null; brand: BrandEkspor; isi: IsiEkspor }

export const PILIHAN_EKSPOR_AWAL: PilihanEkspor = { tahun: null, brand: 'semua', isi: 'semua' };
export const LABEL_BRAND_EKSPOR: Record<BrandEkspor, string> = { semua: 'Semua brand', MVI: 'MVI saja', IVP: 'IVP saja' };
export const LABEL_ISI_EKSPOR: Record<IsiEkspor, string> = { semua: 'Semua project', tahapan: 'Sudah ada tahapan' };

export const cocokBrandEkspor = (brand: BrandEkspor, brandProyek: string | null | undefined) =>
  brand === 'semua' || brandProyek === brand || brandProyek === 'BOTH';

export const tahunBast = (p: Pick<IncentiveProjectRow, 'bast_date'>) => (p.bast_date ? new Date(p.bast_date).getFullYear() : null);

export function proyekUntukEkspor<T extends Pick<IncentiveProjectRow, 'id' | 'brand' | 'bast_date'>>(
  projects: T[], idBertahapan: Set<string>, pilihan: PilihanEkspor, lingkupBrand: string | null | undefined,
): T[] {
  return projects
    .filter(p => bolehLihatBrand(lingkupBrand, p.brand) && cocokBrandEkspor(pilihan.brand, p.brand))
    .filter(p => pilihan.isi === 'semua' || idBertahapan.has(p.id))
    .filter(p => pilihan.tahun == null || tahunBast(p) === pilihan.tahun);
}

export const judulBrandEkspor = (brand: BrandEkspor | undefined) => (brand && brand !== 'semua' ? ` · Brand ${brand}` : '');
export const akhiranBrandBerkas = (brand: BrandEkspor | undefined) => (brand && brand !== 'semua' ? `_${brand}` : '');
