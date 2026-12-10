import type { BarisSpek, KartuBanding } from './inti';

const norm = (t: string) => t.toLowerCase().replace(/\s+/g, ' ').trim();

export const barisSama = (b: BarisSpek): boolean =>
  b.nilai.length > 1 && b.nilai.every(v => v.status === 'ada' && !v.unggul && norm(v.teks) !== '' && norm(v.teks) === norm(b.nilai[0].teks));

export const jumlahBarisSama = (k: KartuBanding): number => k.bagian.reduce((n, g) => n + g.baris.filter(barisSama).length, 0);

export function buangBarisSama(k: KartuBanding): KartuBanding {
  return { ...k, bagian: k.bagian.map(g => ({ ...g, baris: g.baris.filter(b => !barisSama(b)) })).filter(g => g.baris.length > 0) };
}

export const hitungUnggul = (k: KartuBanding): number[] =>
  k.produk.map((_, i) => k.bagian.reduce((n, g) => n + g.baris.filter(b => b.nilai[i]?.unggul).length, 0));

export const labelProduk = (k: KartuBanding): string[] =>
  k.produk.map(p => (p.merek && k.produk.filter(x => x.merek === p.merek).length === 1 ? p.merek : p.nama || p.merek));
