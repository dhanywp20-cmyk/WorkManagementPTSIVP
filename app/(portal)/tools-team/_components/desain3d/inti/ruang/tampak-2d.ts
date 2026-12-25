import { lensaFisik, titikVent } from '../proyektor/badan';
import { penggarisSah } from '../presisi';
import { keDunia, sinarProyektor, throwRatioDari, titikBadan } from '../proyektor/inti';
import { daftarRuang, ruangDari } from './inti';
import { potongKotak, selubung } from './geometri-2d';
import { cahayaProyektor, type SisiRuang } from './sinar-2d';
import type { Benda, Ruang, Titik } from '../tipe';

export type ArahTampak = 'atas' | 'depan' | 'belakang' | 'kiri' | 'kanan';
export const ARAH_TAMPAK: { v: ArahTampak; l: string }[] = [
  { v: 'atas', l: 'Atas' }, { v: 'depan', l: 'Depan' }, { v: 'belakang', l: 'Belakang' }, { v: 'kiri', l: 'Samping kiri' }, { v: 'kanan', l: 'Samping kanan' },
];
export type T2 = [number, number];

export function ke2D(arah: ArahTampak, [x, y, z]: Titik): T2 {
  const m = 1000;
  switch (arah) {
    case 'atas': return [x * m, z * m];
    case 'depan': return [x * m, -y * m];
    case 'belakang': return [-x * m, -y * m];
    case 'kiri': return [-z * m, -y * m];
    case 'kanan': return [z * m, -y * m];
  }
}

export function ke3D(arah: ArahTampak, [u, v]: T2, dalam: number): Titik {
  const a = u / 1000, b = v / 1000;
  switch (arah) {
    case 'atas': return [a, dalam, b];
    case 'depan': return [a, -b, dalam];
    case 'belakang': return [-a, -b, dalam];
    case 'kiri': return [dalam, -b, -a];
    case 'kanan': return [dalam, -b, a];
  }
}
export const kedalamanDari = (arah: ArahTampak, [x, y, z]: Titik) => (arah === 'atas' ? y : arah === 'depan' || arah === 'belakang' ? z : x);

export function geserDunia(arah: ArahTampak, du: number, dv: number): { dx: number; dy: number; dz: number } {
  const u = du / 1000, v = dv / 1000;
  switch (arah) {
    case 'atas': return { dx: u, dy: 0, dz: v };
    case 'depan': return { dx: u, dy: -v, dz: 0 };
    case 'belakang': return { dx: -u, dy: -v, dz: 0 };
    case 'kiri': return { dx: 0, dy: -v, dz: -u };
    case 'kanan': return { dx: 0, dy: -v, dz: u };
  }
}

function hull(titik: T2[]): T2[] {
  const p = [...titik].sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  if (p.length < 3) return p;
  const silang = (o: T2, a: T2, b: T2) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const bawah: T2[] = [], atas: T2[] = [];
  for (const t of p) { while (bawah.length >= 2 && silang(bawah[bawah.length - 2], bawah[bawah.length - 1], t) <= 0) bawah.pop(); bawah.push(t); }
  for (const t of [...p].reverse()) { while (atas.length >= 2 && silang(atas[atas.length - 2], atas[atas.length - 1], t) <= 0) atas.pop(); atas.push(t); }
  return [...bawah.slice(0, -1), ...atas.slice(0, -1)];
}
const kotakDari = (pg: T2[]) => ({
  u0: Math.min(...pg.map(p => p[0])), u1: Math.max(...pg.map(p => p[0])), v0: Math.min(...pg.map(p => p[1])), v1: Math.max(...pg.map(p => p[1])),
});
export const luasPoligon = (pg: T2[]) => Math.abs(pg.reduce((s, p, i) => { const q = pg[(i + 1) % pg.length]; return s + p[0] * q[1] - q[0] * p[1]; }, 0)) / 2;
export function diDalam(pg: T2[], [x, y]: T2): boolean {
  let dalam = false;
  for (let i = 0, j = pg.length - 1; i < pg.length; j = i++) {
    const [xi, yi] = pg[i], [xj, yj] = pg[j];
    if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) dalam = !dalam;
  }
  return dalam;
}

export interface Bentuk2D { id: string; jenis: Benda['jenis']; nama: string; poligon: T2[]; kotak: { u0: number; u1: number; v0: number; v1: number } }
export interface Sinar2D { id: string; poligon: T2[]; gambar: T2[]; terang?: [T2, T2][] }
export type JenisUkur2D = 'ruang' | 'dinding' | 'throw' | 'gambar' | 'penggaris';
export interface Ukur2D { a: T2; b: T2; nilai: number; geser: number; tebal?: boolean; jenis?: JenisUkur2D; id?: string; awalan?: string }
export interface Lensa2D { id: string; poligon: T2[] }
export interface Vent2D { id: string; jenis: 'buang' | 'masuk'; a: T2; b: T2 }
export interface Label2D { id: string; p: T2; teks: string; rata?: 'start' | 'end' }
export interface Tampak2D {
  arah: ArahTampak; ruang: { u0: number; u1: number; v0: number; v1: number }[]; bentuk: Bentuk2D[]; sinar: Sinar2D[]; ukur: Ukur2D[];
  lensa: Lensa2D[]; vent: Vent2D[]; label: Label2D[]; penggaris: Ukur2D[];
  batas: { u0: number; u1: number; v0: number; v1: number }; judul?: string; bantu?: [T2, T2][];
}

export function pojokBenda(b: Benda): Titik[] {
  const t: Titik[] = [], proyektor = b.jenis === 'proyektor';
  for (const x of [-1, 1]) for (const y of [0, 1]) for (const z of [-1, 1]) {
    const lokal: Titik = [(x * b.w) / 2, y * b.h, (z * b.d) / 2];
    t.push(keDunia(b, proyektor ? titikBadan(b, lokal) : lokal));
  }
  return t;
}

export function tampak2D(arah: ArahTampak, ruang: Ruang, semua: Benda[], tampil: (b: Benda) => boolean = () => true): Tampak2D {
  const P = (t: Titik) => ke2D(arah, t);
  const benda = semua.filter(tampil);
  const kotakRuang = daftarRuang(ruang).map(k => kotakDari([P([k.x0, 0, 0]), P([k.x0 + k.p, k.t, k.l])]));
  const bentuk: Bentuk2D[] = benda.filter(b => b.jenis !== 'teks' && b.w > 0 && b.d > 0)
    .map(b => { const poligon = hull(pojokBenda(b).map(P)); return { id: b.id, jenis: b.jenis, nama: b.nama, poligon, kotak: kotakDari(poligon) }; })
    .sort((a, b) => luasPoligon(b.poligon) - luasPoligon(a.poligon));
  const label: Label2D[] = bentuk.filter(x => x.nama && !benda.find(b => b.id === x.id)?.sembunyiLabel)
    .map(x => ({ id: x.id, teks: x.nama, p: [(x.kotak.u0 + x.kotak.u1) / 2, (x.kotak.v0 + x.kotak.v1) / 2] as T2 }));
  const lensa: Lensa2D[] = [], vent: Vent2D[] = [];
  for (const b of benda) {
    if (b.jenis !== 'proyektor') continue;
    const l = lensaFisik(b);
    lensa.push({ id: b.id, poligon: hull([...l.muka, ...l.ujung].map(P)) });
    const panjang = Math.max(0.15, Math.max(b.w, b.d) * 0.35);
    for (const [sisi, jenis] of [[b.ventBuang, 'buang'], [b.ventMasuk, 'masuk']] as const) {
      if (!sisi) continue;
      const v = titikVent(b, sisi, panjang), a = P(v.pusat), c = P(v.ujung);
      vent.push(jenis === 'buang' ? { id: b.id, jenis, a, b: c } : { id: b.id, jenis, a: c, b: a });
    }
  }

  const sinar: Sinar2D[] = [], ukur: Ukur2D[] = [];
  const tambah = (u: Ukur2D) => {
    if (!Number.isFinite(u.nilai)) return;
    if (u.nilai < 20) return;
    const dekat = (p: T2, q: T2, r: number) => Math.hypot(p[0] - q[0], p[1] - q[1]) < r;
    if (ukur.some(x => Math.hypot(x.a[0] - u.a[0], x.a[1] - u.a[1]) + Math.hypot(x.b[0] - u.b[0], x.b[1] - u.b[1]) < 20)) return;
    if (ukur.some(x => Math.abs(x.nilai - u.nilai) < 1 && ((dekat(x.a, u.a, 300) && dekat(x.b, u.b, 300)) || (dekat(x.a, u.b, 300) && dekat(x.b, u.a, 300))))) return;
    ukur.push(u);
  };

  const lebarRuang = Math.max(...kotakRuang.map(k => Math.max(k.u1 - k.u0, k.v1 - k.v0)), 1000);
  const jarakUkur = Math.max(250, lebarRuang * 0.05);
  for (const k of kotakRuang) {
    tambah({ a: [k.u0, k.v0], b: [k.u1, k.v0], nilai: k.u1 - k.u0, geser: -jarakUkur * 1.6, tebal: true, jenis: 'ruang' });
    tambah({ a: [k.u1, k.v0], b: [k.u1, k.v1], nilai: k.v1 - k.v0, geser: -jarakUkur * 1.6, tebal: true, jenis: 'ruang' });
  }

  const kotak3 = daftarRuang(ruang), lantaiPlafon = (x: SisiRuang) => x === 'lantai' || x === 'plafon';
  for (const p of benda) {
    if (p.jenis !== 'proyektor') continue;
    const ri = ruangDari(ruang, p.x), k = kotakRuang[ri] ?? kotakRuang[0];
    const s = sinarProyektor(p, semua, ruang), c = cahayaProyektor(p, s, kotak3[ri] ?? kotak3[0]);
    const relevan = arah === 'atas' || c.sasaran === arah || lantaiPlafon(c.sasaran), titikLensa = P(s.asal);
    const dipakai = arah === 'atas' ? c.permukaan : c.permukaan.filter(x => x.sisi === c.sasaran || lantaiPlafon(x.sisi));
    const sasaran = c.permukaan.find(x => x.sisi === c.sasaran)?.poligon.map(P) ?? [], terang = dipakai.flatMap(x => x.poligon.map(P));
    const menghadap = arah === 'atas' ? lantaiPlafon(c.sasaran) : c.sasaran === arah;
    if (relevan && k) sinar.push({ id: p.id, poligon: potongKotak(selubung([titikLensa, ...(terang.length ? terang : s.sudut.map(P))]), k), gambar: menghadap ? sasaran : [] });
    const bk = bentuk.find(x => x.id === p.id)?.kotak;
    if (!bk || !k) continue;
    const pusat = P([(s.sudut[0][0] + s.sudut[2][0]) / 2, (s.sudut[0][1] + s.sudut[2][1]) / 2, (s.sudut[0][2] + s.sudut[2][2]) / 2]);
    const a2: T2 = [pusat[0] - titikLensa[0], pusat[1] - titikLensa[1]], L2 = Math.hypot(a2[0], a2[1]);
    const diRuang = pusat[0] > k.u0 - 5 && pusat[0] < k.u1 + 5 && pusat[1] > k.v0 - 5 && pusat[1] < k.v1 + 5;
    const adaThrow = relevan && diRuang && L2 > s.jarak * 1000 * 0.97;
    const lewati = adaThrow ? (Math.abs(a2[0]) >= Math.abs(a2[1]) ? (a2[0] > 0 ? 'kanan' : 'kiri') : a2[1] > 0 ? 'bawah' : 'atas') : '';
    const cu = (bk.u0 + bk.u1) / 2, cv = (bk.v0 + bk.v1) / 2;
    const kiri = bk.u0 - k.u0, kanan = k.u1 - bk.u1, atas = bk.v0 - k.v0, bawah = k.v1 - bk.v1;
    const dinding = (u: Omit<Ukur2D, 'geser'>) => tambah({ ...u, geser: 0, jenis: 'dinding' });
    const keKiri = () => dinding({ a: [k.u0, cv], b: [bk.u0, cv], nilai: kiri }), keKanan = () => dinding({ a: [bk.u1, cv], b: [k.u1, cv], nilai: kanan });
    const keAtas = () => dinding({ a: [cu, k.v0], b: [cu, bk.v0], nilai: atas }), keBawah = () => dinding({ a: [cu, bk.v1], b: [cu, k.v1], nilai: bawah });
    if (lewati !== 'kiri' && lewati !== 'kanan') { if (kiri <= kanan) keKiri(); else keKanan(); }
    if (arah === 'atas') { if (lewati !== 'atas' && lewati !== 'bawah') { if (atas <= bawah) keAtas(); else keBawah(); } } else {
      if (lewati !== 'atas') keAtas();
      if (lewati !== 'bawah') keBawah();
    }
    if (!relevan) continue;
    if (adaThrow) tambah({ a: titikLensa, b: pusat, nilai: s.jarak * 1000, geser: 0, jenis: 'throw', awalan: 'L = ' });
    if (!sasaran.length) continue;
    const g = kotakDari(sasaran), cx = (k.u0 + k.u1) / 2, cy = (k.v0 + k.v1) / 2, j = jarakUkur * 0.6;
    if (g.u1 - g.u0 > 50) tambah(g.v1 > cy ? { a: [g.u0, g.v1], b: [g.u1, g.v1], nilai: g.u1 - g.u0, geser: j, jenis: 'gambar' } : { a: [g.u0, g.v0], b: [g.u1, g.v0], nilai: g.u1 - g.u0, geser: -j, jenis: 'gambar' });
    if (g.v1 - g.v0 > 50) tambah(g.u1 > cx ? { a: [g.u1, g.v0], b: [g.u1, g.v1], nilai: g.v1 - g.v0, geser: -j, jenis: 'gambar' } : { a: [g.u0, g.v0], b: [g.u0, g.v1], nilai: g.v1 - g.v0, geser: j, jenis: 'gambar' });
  }

  const penggaris: Ukur2D[] = penggarisSah(ruang.penggaris).flatMap(x => {
    const a = P(x.a), b = P(x.b), nilai = Math.hypot(b[0] - a[0], b[1] - a[1]);
    return nilai >= 5 ? [{ a, b, nilai, geser: 0, jenis: 'penggaris' as const, id: x.id }] : [];
  });
  const titik = [...kotakRuang.flatMap(k => [[k.u0, k.v0], [k.u1, k.v1]] as T2[]), ...bentuk.flatMap(b => b.poligon), ...sinar.flatMap(s => s.poligon),
    ...lensa.flatMap(l => l.poligon), ...vent.flatMap(v => [v.a, v.b]), ...penggaris.flatMap(g => [g.a, g.b])];
  const t = jarakUkur * 2.6, kb = titik.length ? kotakDari(titik) : { u0: 0, u1: 1000, v0: 0, v1: 1000 };
  return { arah, ruang: kotakRuang, bentuk, sinar, ukur, lensa, vent, label, penggaris, batas: { u0: kb.u0 - t, u1: kb.u1 + t, v0: kb.v0 - t, v1: kb.v1 + t } };
}

export function kepalaTampak(judul: string, benda: Benda[]): { label: string; nilai: string }[] {
  const proj = benda.filter(b => b.jenis === 'proyektor');
  const baris = [{ label: 'Gambar', nilai: judul }];
  if (!proj.length) return baris;
  const hitung = new Map<string, number>();
  for (const p of proj) hitung.set(p.nama, (hitung.get(p.nama) ?? 0) + 1);
  baris.push({ label: 'Proyektor', nilai: [...hitung].map(([n, j]) => `${n} (${j} unit)`).join(', ') });
  const tr = [...new Set(proj.map(p => throwRatioDari(p).toFixed(2).replace('.', ',')))];
  baris.push({ label: 'Throw ratio', nilai: `${tr.join(' / ')} : 1` });
  return baris;
}
