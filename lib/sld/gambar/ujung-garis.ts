import { TITIK_UJUNG } from './gaya';
import { n } from './teks';
import type { JenisUjung, Kabel, Titik } from '../tipe';

export type { JenisUjung };
export const JENIS_UJUNG: { k: JenisUjung; l: string }[] = [
  { k: 'tidak', l: 'Tanpa' }, { k: 'panah', l: 'Panah penuh' }, { k: 'terbuka', l: 'Panah terbuka' }, { k: 'titik', l: 'Titik' },
  { k: 'lingkaran', l: 'Lingkaran kosong' }, { k: 'berlian', l: 'Belah ketupat' }, { k: 'garis', l: 'Garis tegak' },
];
export const TEBAL_GARIS = { min: 0.2, maks: 2.5 } as const;
export const SKALA_UJUNG = { min: 0.5, maks: 3 } as const;
const PANJANG = 2.2, LEBAR = 1.8;

const jepit = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
const sahJenis = (v: unknown): v is JenisUjung => JENIS_UJUNG.some(j => j.k === v);

export const ujungAwal = (c: Pick<Kabel, 'ujungAwal'>, cabangUtama: boolean): JenisUjung => c.ujungAwal ?? (cabangUtama ? 'titik' : 'tidak');
export const ujungAkhir = (c: Pick<Kabel, 'ujungAkhir' | 'duaArah'>): JenisUjung => c.ujungAkhir ?? (c.duaArah ? 'titik' : 'panah');
export const tebalKabel = (c: Pick<Kabel, 'tebal'>, bawaan: number) => (c.tebal === undefined ? bawaan : jepit(c.tebal, TEBAL_GARIS.min, TEBAL_GARIS.maks));
export const skalaUjung = (c: Pick<Kabel, 'skalaUjung'>) => (c.skalaUjung === undefined ? 1 : jepit(c.skalaUjung, SKALA_UJUNG.min, SKALA_UJUNG.maks));

export function bersihkanGayaUjung(c: Record<string, unknown>): Pick<Kabel, 'ujungAwal' | 'ujungAkhir' | 'tebal' | 'skalaUjung'> {
  const angka = (v: unknown, b: { min: number; maks: number }) => (typeof v === 'number' && Number.isFinite(v) ? Math.round(jepit(v, b.min, b.maks) * 100) / 100 : undefined);
  const hasil = {
    ujungAwal: sahJenis(c.ujungAwal) ? c.ujungAwal : undefined, ujungAkhir: sahJenis(c.ujungAkhir) ? c.ujungAkhir : undefined,
    tebal: angka(c.tebal, TEBAL_GARIS), skalaUjung: angka(c.skalaUjung, SKALA_UJUNG),
  };
  return Object.fromEntries(Object.entries(hasil).filter(([, v]) => v !== undefined));
}

export function bentukUjung(t: Titik[], jenis: JenisUjung, warna: string, tebal: number, skala = 1): { titik: Titik[]; svg: string } {
  const z = t[t.length - 1], y = t[t.length - 2];
  if (!z || !y || jenis === 'tidak') return { titik: t, svg: '' };
  const l = Math.hypot(z.x - y.x, z.y - y.y);
  const L = PANJANG * skala, W = LEBAR * skala, R = TITIK_UJUNG * skala;
  if (jenis === 'titik') return { titik: t, svg: `<circle cx="${n(z.x)}" cy="${n(z.y)}" r="${n(R)}" fill="${warna}"/>` };
  if (l < 1e-6) return { titik: t, svg: '' };
  const ux = (z.x - y.x) / l, uy = (z.y - y.y) / l, px = -uy, py = ux;
  const di = (maju: number, samping: number) => ({ x: z.x - ux * maju + px * samping, y: z.y - uy * maju + py * samping });
  const ganti = (p: Titik) => [...t.slice(0, -1), p];
  if (jenis === 'garis') {
    const a = di(0, W / 2), b = di(0, -W / 2);
    return { titik: t, svg: `<path d="M${n(a.x)} ${n(a.y)} L${n(b.x)} ${n(b.y)}" stroke="${warna}" stroke-width="${n(Math.max(tebal, 0.35))}" fill="none"/>` };
  }
  if (jenis === 'lingkaran') {
    if (l < R * 2 + 0.2) return { titik: t, svg: '' };
    const c = di(R, 0);
    return { titik: ganti(di(R * 2, 0)), svg: `<circle cx="${n(c.x)}" cy="${n(c.y)}" r="${n(R)}" fill="#ffffff" stroke="${warna}" stroke-width="${n(Math.max(tebal * 0.8, 0.25))}"/>` };
  }
  if (l < L + 0.2) return { titik: t, svg: '' };
  if (jenis === 'terbuka') {
    const a = di(L, W / 2), b = di(L, -W / 2);
    return { titik: t, svg: `<path d="M${n(a.x)} ${n(a.y)} L${n(z.x)} ${n(z.y)} L${n(b.x)} ${n(b.y)}" stroke="${warna}" stroke-width="${n(Math.max(tebal, 0.3))}" fill="none" stroke-linejoin="miter"/>` };
  }
  if (jenis === 'berlian') {
    const a = di(L / 2, W / 2), b = di(L, 0), c = di(L / 2, -W / 2);
    return { titik: ganti(b), svg: `<path d="M${n(z.x)} ${n(z.y)} L${n(a.x)} ${n(a.y)} L${n(b.x)} ${n(b.y)} L${n(c.x)} ${n(c.y)} Z" fill="${warna}"/>` };
  }
  const a = di(L, W / 2), b = di(L, -W / 2), dasar = di(L, 0);
  return { titik: ganti(dasar), svg: `<path d="M${n(z.x)} ${n(z.y)} L${n(a.x)} ${n(a.y)} L${n(b.x)} ${n(b.y)} Z" fill="${warna}"/>` };
}

export function keduaUjung(t: Titik[], awal: JenisUjung, akhir: JenisUjung, warna: string, tebal: number, skala = 1): { titik: Titik[]; svg: string } {
  const b = bentukUjung(t, akhir, warna, tebal, skala);
  const a = bentukUjung([...b.titik].reverse(), awal, warna, tebal, skala);
  return { titik: [...a.titik].reverse(), svg: b.svg + a.svg };
}

const VISIO: Record<JenisUjung, number> = { tidak: 0, panah: 13, terbuka: 1, titik: 10, lingkaran: 20, berlian: 22, garis: 12 };
export const panahVisio = (j: JenisUjung) => VISIO[j];
export const ukuranPanahVisio = (skala: number) => (skala < 0.8 ? 0 : skala < 1.3 ? 1 : skala < 1.8 ? 2 : skala < 2.5 ? 3 : 4);
