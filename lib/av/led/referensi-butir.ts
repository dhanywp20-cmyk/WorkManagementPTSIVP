import type { RefLED } from '@/lib/tools/desain-ruang';
import { type BrandLED, brandModul, type Hardware, kunciModul, type ModulLED } from '../hitung/inti';

export type JenisRef = 'brand' | 'modul' | 'kartu' | 'vp';
export type Butir = { jenis: 'brand'; isi: BrandLED } | { jenis: 'modul'; isi: ModulLED } | { jenis: 'kartu' | 'vp'; isi: Hardware };
export type Peta = Map<string, Butir>;

export const LABEL_JENIS: Record<JenisRef, string> = { brand: 'Brand', modul: 'Modul', kartu: 'Sending card', vp: 'Video processor' };

export const namaButir = (b: Butir) => (b.jenis === 'modul' ? kunciModul(b.isi) : b.isi.nama.trim());
export const namaTampil = (b: Butir) => namaButir(b).split('|').filter(Boolean).join(' ');
export const kunciSetara = (b: Butir) => `${b.jenis}:${namaButir(b).toLowerCase()}`;

const sidik = (b: Butir): string => {
  if (b.jenis === 'brand') return JSON.stringify([b.isi.nama.trim(), b.isi.sendiri]);
  if (b.jenis === 'modul') {
    const m = b.isi;
    return JSON.stringify([brandModul(m), m.kode, m.model?.trim() ?? '', m.unit === 'cabinet', m.pitch, m.w, m.h, m.pxW, m.pxH, m.tipe, m.guna]);
  }
  const h = b.isi;
  return JSON.stringify([h.nama, h.merek ?? '', h.maksPx, h.port, h.senderBawaan, h.ket, ...(h.panel ? [h.panel.rak, h.panel.port.map(p => [p.j, p.x, p.y, p.label])] : [])]);
};
export const sama = (a: Butir | undefined, b: Butir | undefined) => !!a && !!b && sidik(a) === sidik(b);

export const butirDari = (r: RefLED): Butir[] => [
  ...(r.brand ?? []).map((isi): Butir => ({ jenis: 'brand', isi })),
  ...r.modul.map((isi): Butir => ({ jenis: 'modul', isi })),
  ...r.kartu.map((isi): Butir => ({ jenis: 'kartu', isi })),
  ...r.vp.map((isi): Butir => ({ jenis: 'vp', isi })),
];

export function berkunci(r: RefLED): [string, Butir][] {
  const ke = new Map<string, number>();
  return butirDari(r).map(b => {
    const k = `${b.jenis}:${namaButir(b)}`, n = (ke.get(k) ?? 0) + 1;
    ke.set(k, n);
    return [n > 1 ? `${k}#${n}` : k, b];
  });
}

export const petakan = (r: RefLED): Peta => new Map(berkunci(r));

export const susun = (daftar: Iterable<Butir>): RefLED => {
  const r: Required<RefLED> = { modul: [], kartu: [], vp: [], brand: [] };
  for (const b of daftar) {
    if (b.jenis === 'brand') r.brand.push(b.isi);
    else if (b.jenis === 'modul') r.modul.push(b.isi);
    else r[b.jenis].push(b.isi);
  }
  return r;
};
