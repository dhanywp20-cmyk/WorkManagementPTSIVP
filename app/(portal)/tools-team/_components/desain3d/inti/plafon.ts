import { daftarRuang, ruangDari } from './ruang';
import type { Benda, JenisPlafon, ModelPlafon, Ruang } from './tipe';

export const LABEL_PLAFON: Record<JenisPlafon, string> = { polos: 'Polos', grid: 'Kotak-kotak', cell: 'Cube (open cell)' };
export const MODUL_PLAFON: Record<Exclude<JenisPlafon, 'polos'>, { mx: number; mz: number; label: string }[]> = {
  grid: [{ mx: 0.6, mz: 0.6, label: '60 × 60 cm' }, { mx: 1.2, mz: 0.6, label: '120 × 60 cm' }],
  cell: [{ mx: 0.1, mz: 0.1, label: '10 × 10 cm' }, { mx: 0.15, mz: 0.15, label: '15 × 15 cm' }, { mx: 0.2, mz: 0.2, label: '20 × 20 cm' }],
};
export const CELAH_BUKAAN = 0.03;
export const TINGGI_SIRIP = 0.05;

export interface Persegi { x0: number; x1: number; z0: number; z1: number }
export interface LetakModul { ke: number; jumlah: number; a: number; b: number; keRangka: number | null }

const r6 = (v: number) => Math.round(v * 1e6) / 1e6;

export function modulPlafon(m: ModelPlafon | undefined): { mx: number; mz: number } | null {
  if (!m || m.jenis === 'polos') return null;
  const awal = MODUL_PLAFON[m.jenis][m.jenis === 'cell' ? 1 : 0];
  const sah = (v: number | undefined, d: number) => (v !== undefined && v >= 0.05 && v <= 3 ? v : d);
  return { mx: sah(m.mx, awal.mx), mz: sah(m.mz, awal.mz) };
}

export function garisModul(panjang: number, modul: number): number[] {
  const n = Math.floor(panjang / modul + 1e-9);
  if (n < 1 || modul <= 0) return [];
  const sisa = r6(panjang - n * modul);
  const tepi = sisa < 1e-6 ? modul : (sisa + modul) / 2;
  const hasil: number[] = [];
  for (let v = tepi; v < panjang - tepi + 1e-6; v += modul) hasil.push(r6(v));
  return hasil.filter(v => v > 1e-6 && v < panjang - 1e-6);
}

export function letakModul(v: number, panjang: number, modul: number): LetakModul {
  const batas = [0, ...garisModul(panjang, modul), panjang];
  let i = batas.findIndex((x, j) => j < batas.length - 1 && v < batas[j + 1]);
  if (i < 0) i = batas.length - 2;
  const a = batas[i], b = batas[i + 1];
  const jarak = [...(a > 0 ? [v - a] : []), ...(b < panjang ? [b - v] : [])];
  return { ke: i + 1, jumlah: batas.length - 1, a, b, keRangka: jarak.length ? r6(Math.max(0, Math.min(...jarak))) : null };
}

export function potongRuas(a0: number, a1: number, celah: [number, number][]): [number, number][] {
  let ruas: [number, number][] = [[a0, a1]];
  for (const [c0, c1] of celah) {
    ruas = ruas.flatMap(([p, q]): [number, number][] => (c1 <= p || c0 >= q ? [[p, q]] : ([[p, c0], [c1, q]] as [number, number][]).filter(([u, w]) => w - u > 0.005)));
  }
  return ruas;
}

export const tembusPlafon = (b: Benda, t: number) => b.jenis === 'proyektor' && b.elev + b.h > t + 0.005;

export function tapakBukaan(b: Benda): { hw: number; hd: number } {
  const r = (b.rot * Math.PI) / 180, c = Math.abs(Math.cos(r)), s = Math.abs(Math.sin(r));
  return { hw: (b.w * c + b.d * s) / 2 + CELAH_BUKAAN, hd: (b.w * s + b.d * c) / 2 + CELAH_BUKAAN };
}

export function bukaanPlafon(benda: Benda[], ruang: Ruang): Persegi[][] {
  const kotak = daftarRuang(ruang), hasil: Persegi[][] = kotak.map(() => []);
  if (!ruang.modelPlafon) return hasil;
  for (const b of benda) {
    const i = ruangDari(ruang, b.x), k = kotak[i];
    if (!k || !tembusPlafon(b, k.t)) continue;
    const { hw, hd } = tapakBukaan(b);
    const p = { x0: Math.max(k.x0, b.x - hw), x1: Math.min(k.x0 + k.p, b.x + hw), z0: Math.max(0, b.z - hd), z1: Math.min(k.l, b.z + hd) };
    if (p.x1 - p.x0 > 0.01 && p.z1 - p.z0 > 0.01) hasil[i].push({ x0: r6(p.x0), x1: r6(p.x1), z0: r6(p.z0), z1: r6(p.z1) });
  }
  return hasil.map(gabungBukaan);
}

export interface LetakPlafon {
  t: number; tembus: boolean; bukaan: { w: number; d: number };
  grid: { x: LetakModul; z: LetakModul; muat: boolean; tengah: { x: number; z: number }; modul: { mx: number; mz: number } } | null;
}

export function letakDiPlafon(b: Benda, ruang: Ruang): LetakPlafon | null {
  const m = ruang.modelPlafon;
  if (!m) return null;
  const k = daftarRuang(ruang)[ruangDari(ruang, b.x)], { hw, hd } = tapakBukaan(b), modul = modulPlafon(m);
  const dasar = { t: k.t, tembus: tembusPlafon(b, k.t), bukaan: { w: r6(hw * 2), d: r6(hd * 2) } };
  if (!modul || m.jenis !== 'grid') return { ...dasar, grid: null };
  const lx = b.x - k.x0, x = letakModul(lx, k.p, modul.mx), z = letakModul(b.z, k.l, modul.mz);
  const muat = lx - hw >= x.a - 1e-6 && lx + hw <= x.b + 1e-6 && b.z - hd >= z.a - 1e-6 && b.z + hd <= z.b + 1e-6;
  return { ...dasar, grid: { x, z, muat, tengah: { x: r6(k.x0 + (x.a + x.b) / 2), z: r6((z.a + z.b) / 2) }, modul } };
}

const bertemu = (a: Persegi, b: Persegi) => a.x0 <= b.x1 + 0.01 && b.x0 <= a.x1 + 0.01 && a.z0 <= b.z1 + 0.01 && b.z0 <= a.z1 + 0.01;

export function gabungBukaan(daftar: Persegi[]): Persegi[] {
  const hasil = daftar.map(p => ({ ...p }));
  for (let ubah = true; ubah;) {
    ubah = false;
    for (let i = 0; i < hasil.length && !ubah; i++) {
      for (let j = i + 1; j < hasil.length; j++) {
        if (!bertemu(hasil[i], hasil[j])) continue;
        const a = hasil[i], b = hasil[j];
        hasil[i] = { x0: Math.min(a.x0, b.x0), x1: Math.max(a.x1, b.x1), z0: Math.min(a.z0, b.z0), z1: Math.max(a.z1, b.z1) };
        hasil.splice(j, 1); ubah = true; break;
      }
    }
  }
  return hasil;
}

export function bidangTanpaBukaan(r: Persegi, bukaan: Persegi[]): Persegi[] {
  const urut = (v: number[]) => [...new Set(v.map(r6))].sort((a, b) => a - b);
  const xs = urut([r.x0, r.x1, ...bukaan.flatMap(b => [b.x0, b.x1]).filter(v => v > r.x0 && v < r.x1)]);
  const zs = urut([r.z0, r.z1, ...bukaan.flatMap(b => [b.z0, b.z1]).filter(v => v > r.z0 && v < r.z1)]);
  const hasil: Persegi[] = [];
  for (let j = 0; j < zs.length - 1; j++) {
    const zc = (zs[j] + zs[j + 1]) / 2;
    let awal: number | null = null;
    for (let i = 0; i <= xs.length - 1; i++) {
      const xc = i < xs.length - 1 ? (xs[i] + xs[i + 1]) / 2 : NaN;
      const isi = i < xs.length - 1 && !bukaan.some(b => xc > b.x0 && xc < b.x1 && zc > b.z0 && zc < b.z1);
      if (isi && awal === null) awal = xs[i];
      if (!isi && awal !== null) { hasil.push({ x0: awal, x1: xs[i], z0: zs[j], z1: zs[j + 1] }); awal = null; }
    }
  }
  return hasil;
}
