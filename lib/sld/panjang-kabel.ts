import { GAYA_KABEL, URUTAN_JENIS } from './gaya';
import type { JenisKabel } from './tipe';

export const PANJANG_MAKS_M = 10000;

export function panjangKabelSah(v: unknown): number | undefined {
  if (v === null || v === undefined || v === '') return undefined;
  const x = typeof v === 'string' ? Number(v.replace(',', '.')) : Number(v);
  return Number.isFinite(x) && x > 0 ? Math.round(Math.min(PANJANG_MAKS_M, x) * 10) / 10 : undefined;
}

export const teksMeter = (m: number) => (m > 0 ? `${m.toLocaleString('id-ID', { maximumFractionDigits: 1 })} m` : '');

export interface BarisPanjang { jenis: JenisKabel; media: string; meter: number }
export interface RekapKabel { kabel: string; jenis: JenisKabel; koneksi: number; meter: number; tanpaPanjang: number }

export const namaRekap = (b: Pick<BarisPanjang, 'jenis' | 'media'>) => b.media.trim().replace(/\s+/g, ' ') || GAYA_KABEL[b.jenis].label;

export function rekapKabel(baris: BarisPanjang[]): RekapKabel[] {
  const m = new Map<string, RekapKabel>();
  for (const b of baris) {
    const kabel = namaRekap(b), k = `${b.jenis}|${kabel.toLowerCase()}`;
    const r = m.get(k) ?? { kabel, jenis: b.jenis, koneksi: 0, meter: 0, tanpaPanjang: 0 };
    r.koneksi++;
    if (b.meter > 0) r.meter = Math.round((r.meter + b.meter) * 10) / 10; else r.tanpaPanjang++;
    m.set(k, r);
  }
  return [...m.values()].sort((a, b) => URUTAN_JENIS.indexOf(a.jenis) - URUTAN_JENIS.indexOf(b.jenis) || a.kabel.localeCompare(b.kabel));
}

export const adaPanjang = (baris: BarisPanjang[]) => baris.some(b => b.meter > 0);

export const teksRekap = (r: RekapKabel) => `${teksMeter(r.meter) || '-'}${r.tanpaPanjang ? ` (+${r.tanpaPanjang} belum diukur)` : ''}`;
