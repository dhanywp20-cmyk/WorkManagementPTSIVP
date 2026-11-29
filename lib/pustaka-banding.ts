import type { Bidang, EntriPustaka, JenisPustaka } from './pustaka';

export const MIN_BANDING = 2, MAKS_BANDING = 4;

export function tampilBidang(e: EntriPustaka, b: Bidang): string {
  const v = e.data[b.k];
  if (v === undefined || v === '') return '—';
  if (b.tipe === 'pilih') return b.opsi?.find(o => o.v === String(v))?.l ?? String(v);
  return `${typeof v === 'number' ? v.toLocaleString('id-ID') : v}${b.satuan ? ` ${b.satuan}` : ''}`;
}

export interface BarisBanding { k: string; l: string; nilai: string[]; beda: boolean }

export function barisBanding(jenis: JenisPustaka, entri: EntriPustaka[]): BarisBanding[] {
  return jenis.bidang
    .filter(b => b.tipe !== 'panjang' || b.k === 'catatan')
    .map(b => {
      const nilai = entri.map(e => tampilBidang(e, b));
      return { k: b.k, l: b.l, nilai, beda: new Set(nilai.map(n => n.toLowerCase())).size > 1 };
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
