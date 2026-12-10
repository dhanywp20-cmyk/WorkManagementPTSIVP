import type { Bidang, EntriPustaka, JenisPustaka } from './pustaka';

export const MIN_BANDING = 2, MAKS_BANDING = 4;

export function tampilBidang(e: EntriPustaka, b: Bidang): string {
  const v = e.data[b.k];
  if (v === undefined || v === '') return '—';
  if (b.tipe === 'pilih') return b.opsi?.find(o => o.v === String(v))?.l ?? String(v);
  return `${typeof v === 'number' ? v.toLocaleString('id-ID') : v}${b.satuan ? ` ${b.satuan}` : ''}`;
}

export interface BarisBanding { k: string; l: string; nilai: string[]; beda: boolean; arah?: 1 | -1; terbaik?: number[] }

export const ARAH_BANDING: Readonly<Record<string, Readonly<Record<string, 1 | -1>>>> = {
  proyektor: { lumen: 1, kontras: 1, shiftAtas: 1, shiftBawah: 1, shiftHorizontal: 1, watt: -1 },
  speaker: { sensitivitas: 1, wattMaks: 1 },
  amplifier: { wattKanal: 1, u: -1, kg: -1, watt: -1 },
  display: { nits: 1, watt: -1 },
  'perangkat-rak': { u: -1, kg: -1, watt: -1 },
  'perangkat-poe': { watt: -1 },
};

export function terbaikBanding(nilai: unknown[], arah: 1 | -1): number[] | undefined {
  if (nilai.length < 2 || !nilai.every(v => typeof v === 'number' && Number.isFinite(v))) return undefined;
  const angka = nilai as number[];
  const juara = arah === 1 ? Math.max(...angka) : Math.min(...angka);
  const idx = angka.flatMap((v, i) => (v === juara ? [i] : []));
  return idx.length < angka.length ? idx : undefined;
}

export const skorBanding = (baris: BarisBanding[], n: number): number[] =>
  Array.from({ length: n }, (_, i) => baris.filter(r => r.terbaik?.includes(i)).length);

export function barisBanding(jenis: JenisPustaka, entri: EntriPustaka[]): BarisBanding[] {
  return jenis.bidang
    .filter(b => b.tipe !== 'panjang' || b.k === 'catatan')
    .map(b => {
      const nilai = entri.map(e => tampilBidang(e, b));
      const arah = ARAH_BANDING[jenis.v]?.[b.k];
      const terbaik = arah ? terbaikBanding(entri.map(e => e.data[b.k]), arah) : undefined;
      return { k: b.k, l: b.l, nilai, beda: new Set(nilai.map(n => n.toLowerCase())).size > 1, ...(arah && { arah }), ...(terbaik && { terbaik }) };
    })
    .filter(r => r.nilai.some(n => n !== '—'));
}

const selTsv = (s: string) => s.replace(/[\t\r\n]+/g, ' ').trim();

export function tsvBanding(jenis: JenisPustaka, entri: EntriPustaka[], baris: BarisBanding[]): string {
  return [[jenis.l, ...entri.map(e => e.nama)], ...baris.map(r => [r.l, ...r.nilai])].map(r => r.map(selTsv).join('\t')).join('\n');
}

export function tukarPilihan(pilih: string[], id: string): string[] {
  if (pilih.includes(id)) return pilih.filter(x => x !== id);
  return pilih.length >= MAKS_BANDING ? pilih : [...pilih, id];
}
