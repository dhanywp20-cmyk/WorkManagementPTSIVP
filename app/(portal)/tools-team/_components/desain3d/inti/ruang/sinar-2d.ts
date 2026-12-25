import { arahSinar, lensaDari, type Lensa } from '../proyektor/blending';
import type { Sinar } from '../proyektor/inti';
import type { Benda, Kotak, Titik } from '../tipe';

export type SisiRuang = 'depan' | 'belakang' | 'kiri' | 'kanan' | 'lantai' | 'plafon';
export interface CahayaSisi { sisi: SisiRuang; poligon: Titik[] }
export interface CahayaProyektor { L: Lensa; sasaran: SisiRuang; pusat: Titik; permukaan: CahayaSisi[]; bidang: { n: Titik; P: Titik } }

export const SISI_RUANG: SisiRuang[] = ['depan', 'belakang', 'kiri', 'kanan', 'lantai', 'plafon'];
const kurang = (a: Titik, b: Titik): Titik => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const tambah = (a: Titik, b: Titik, k = 1): Titik => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
const dot = (a: Titik, b: Titik) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const silang = (a: Titik, b: Titik): Titik => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];

export function bidangSisi(k: Kotak, s: SisiRuang): Titik[] {
  const x0 = k.x0, x1 = k.x0 + k.p, t = k.t, l = k.l;
  switch (s) {
    case 'depan': return [[x0, 0, 0], [x1, 0, 0], [x1, t, 0], [x0, t, 0]];
    case 'belakang': return [[x0, 0, l], [x1, 0, l], [x1, t, l], [x0, t, l]];
    case 'kiri': return [[x0, 0, 0], [x0, 0, l], [x0, t, l], [x0, t, 0]];
    case 'kanan': return [[x1, 0, 0], [x1, 0, l], [x1, t, l], [x1, t, 0]];
    case 'lantai': return [[x0, 0, 0], [x1, 0, 0], [x1, 0, l], [x0, 0, l]];
    case 'plafon': return [[x0, t, 0], [x1, t, 0], [x1, t, l], [x0, t, l]];
  }
}

export function potongRuang(pg: Titik[], n: Titik, A: Titik): Titik[] {
  const hasil: Titik[] = [];
  for (let i = 0; i < pg.length; i++) {
    const p = pg[i], q = pg[(i + 1) % pg.length], dp = dot(n, kurang(p, A)), dq = dot(n, kurang(q, A));
    if (dp >= 0) hasil.push(p);
    if ((dp >= 0) !== (dq >= 0)) hasil.push(tambah(p, kurang(q, p), dp / (dp - dq)));
  }
  return hasil;
}

const luas3D = (pg: Titik[]) => {
  let s: Titik = [0, 0, 0];
  for (let i = 1; i + 1 < pg.length; i++) s = tambah(s, silang(kurang(pg[i], pg[0]), kurang(pg[i + 1], pg[0])));
  return Math.hypot(...s) / 2;
};

export function sisiKeluar(O: Titik, d: Titik, k: Kotak): { sisi: SisiRuang; t: number } {
  const calon: { sisi: SisiRuang; t: number }[] = [];
  if (Math.abs(d[0]) > 1e-9) calon.push(d[0] > 0 ? { sisi: 'kanan', t: (k.x0 + k.p - O[0]) / d[0] } : { sisi: 'kiri', t: (k.x0 - O[0]) / d[0] });
  if (Math.abs(d[1]) > 1e-9) calon.push(d[1] > 0 ? { sisi: 'plafon', t: (k.t - O[1]) / d[1] } : { sisi: 'lantai', t: -O[1] / d[1] });
  if (Math.abs(d[2]) > 1e-9) calon.push(d[2] > 0 ? { sisi: 'belakang', t: (k.l - O[2]) / d[2] } : { sisi: 'depan', t: -O[2] / d[2] });
  return calon.filter(c => c.t > 0).reduce<{ sisi: SisiRuang; t: number } | null>((m, c) => (!m || c.t < m.t ? c : m), null) ?? { sisi: 'depan', t: 0 };
}

export function sisiLayar(l: Pick<Benda, 'rot'>): SisiRuang {
  const r = (l.rot * Math.PI) / 180, nx = Math.sin(r), nz = Math.cos(r);
  return Math.abs(nz) >= Math.abs(nx) ? (nz > 0 ? 'depan' : 'belakang') : nx > 0 ? 'kiri' : 'kanan';
}

const SUDUT_GAMBAR: [number, number][] = [[-0.5, -0.5], [0.5, -0.5], [0.5, 0.5], [-0.5, 0.5]];

export function cahayaProyektor(p: Benda, s: Sinar, k: Kotak): CahayaProyektor {
  const L = lensaDari(p);
  if (s.layar) {
    const pg = [...s.sudut], pusat = pg.reduce<Titik>((a, q) => tambah(a, q, 0.25), [0, 0, 0]), sisi = sisiLayar(s.layar);
    return { L, sasaran: sisi, pusat, permukaan: [{ sisi, poligon: pg }], bidang: { n: silang(kurang(pg[1], pg[0]), kurang(pg[3], pg[0])), P: pg[0] } };
  }
  const arah = SUDUT_GAMBAR.map(([u, v]) => arahSinar(L, u, v)), c = arahSinar(L, 0, 0);
  const tepi = arah.map((d, i) => { const n = silang(d, arah[(i + 1) % 4]); return dot(n, c) < 0 ? ([-n[0], -n[1], -n[2]] as Titik) : n; });
  const permukaan = SISI_RUANG.flatMap(sisi => {
    let pg = bidangSisi(k, sisi);
    for (const n of tepi) { pg = potongRuang(pg, n, L.O); if (pg.length < 3) return []; }
    return luas3D(pg) > 1e-4 ? [{ sisi, poligon: pg }] : [];
  });
  const keluar = sisiKeluar(L.O, c, k), bs = bidangSisi(k, keluar.sisi);
  return { L, sasaran: keluar.sisi, pusat: tambah(L.O, c, keluar.t), permukaan, bidang: { n: silang(kurang(bs[1], bs[0]), kurang(bs[3], bs[0])), P: bs[0] } };
}

export function garisGridCahaya(c: CahayaProyektor, kolom: number, baris: number): [Titik, Titik][] {
  const kena = (u: number, v: number): Titik | null => {
    const d = arahSinar(c.L, u, v), dn = dot(c.bidang.n, d);
    if (Math.abs(dn) < 1e-9) return null;
    const t = dot(c.bidang.n, kurang(c.bidang.P, c.L.O)) / dn;
    return t > 0 ? tambah(c.L.O, d, t) : null;
  };
  const hasil: [Titik, Titik][] = [];
  const tambahGaris = (a: Titik | null, b: Titik | null) => { if (a && b) hasil.push([a, b]); };
  for (let i = 1; i < kolom; i++) tambahGaris(kena(-0.5 + i / kolom, -0.5), kena(-0.5 + i / kolom, 0.5));
  for (let j = 1; j < baris; j++) tambahGaris(kena(-0.5, -0.5 + j / baris), kena(0.5, -0.5 + j / baris));
  return hasil;
}
