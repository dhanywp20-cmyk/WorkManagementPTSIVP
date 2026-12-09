export type T2 = [number, number];
export interface Batas2D { u0: number; u1: number; v0: number; v1: number }

const silang = (o: T2, a: T2, b: T2) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);

export function selubung(titik: T2[]): T2[] {
  const p = [...titik].sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  if (p.length < 3) return p;
  const bawah: T2[] = [], atas: T2[] = [];
  for (const t of p) { while (bawah.length >= 2 && silang(bawah[bawah.length - 2], bawah[bawah.length - 1], t) <= 0) bawah.pop(); bawah.push(t); }
  for (const t of [...p].reverse()) { while (atas.length >= 2 && silang(atas[atas.length - 2], atas[atas.length - 1], t) <= 0) atas.pop(); atas.push(t); }
  return [...bawah.slice(0, -1), ...atas.slice(0, -1)];
}

export const kotakDari = (pg: T2[]): Batas2D => ({
  u0: Math.min(...pg.map(p => p[0])), u1: Math.max(...pg.map(p => p[0])), v0: Math.min(...pg.map(p => p[1])), v1: Math.max(...pg.map(p => p[1])),
});
const luasBertanda = (pg: T2[]) => pg.reduce((s, p, i) => { const q = pg[(i + 1) % pg.length]; return s + p[0] * q[1] - q[0] * p[1]; }, 0) / 2;
export const luasPoligon = (pg: T2[]) => Math.abs(luasBertanda(pg));
const searah = (pg: T2[]) => (luasBertanda(pg) < 0 ? [...pg].reverse() : pg);

export function diDalam(pg: T2[], [x, y]: T2): boolean {
  let dalam = false;
  for (let i = 0, j = pg.length - 1; i < pg.length; j = i++) {
    const [xi, yi] = pg[i], [xj, yj] = pg[j];
    if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) dalam = !dalam;
  }
  return dalam;
}

function potongSetengah(pg: T2[], a: T2, b: T2): T2[] {
  const hasil: T2[] = [];
  for (let i = 0; i < pg.length; i++) {
    const p = pg[i], q = pg[(i + 1) % pg.length], sp = silang(a, b, p), sq = silang(a, b, q);
    if (sp >= 0) hasil.push(p);
    if ((sp >= 0) !== (sq >= 0)) { const t = sp / (sp - sq); hasil.push([p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]); }
  }
  return hasil;
}

export function irisanKonveks(subjek: T2[], konveks: T2[]): T2[] {
  const c = searah(konveks);
  let hasil = subjek;
  for (let i = 0; i < c.length && hasil.length >= 3; i++) hasil = potongSetengah(hasil, c[i], c[(i + 1) % c.length]);
  return hasil.length >= 3 ? hasil : [];
}

export const poligonKotak = (k: Batas2D): T2[] => [[k.u0, k.v0], [k.u1, k.v0], [k.u1, k.v1], [k.u0, k.v1]];
export const potongKotak = (pg: T2[], k: Batas2D) => irisanKonveks(pg, poligonKotak(k));

export function potongGaris(a: T2, b: T2, konveks: T2[]): [T2, T2] | null {
  const c = searah(konveks), d: T2 = [b[0] - a[0], b[1] - a[1]];
  let t0 = 0, t1 = 1;
  for (let i = 0; i < c.length; i++) {
    const e0 = c[i], e1 = c[(i + 1) % c.length], sa = silang(e0, e1, a), sd = (e1[0] - e0[0]) * d[1] - (e1[1] - e0[1]) * d[0];
    if (Math.abs(sd) < 1e-12) { if (sa < 0) return null; continue; }
    const t = -sa / sd;
    if (sd > 0) t0 = Math.max(t0, t); else t1 = Math.min(t1, t);
    if (t0 > t1) return null;
  }
  return [[a[0] + d[0] * t0, a[1] + d[1] * t0], [a[0] + d[0] * t1, a[1] + d[1] * t1]];
}
