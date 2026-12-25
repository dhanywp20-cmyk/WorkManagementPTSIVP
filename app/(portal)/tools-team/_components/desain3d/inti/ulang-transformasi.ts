import type { Benda } from './tipe';

export interface Transformasi { dx: number; dz: number; dElev: number; dRot: number; sx: number; sy: number; sz: number; pusat?: [number, number]; salin?: boolean }

const GEOMETRI = new Set(['x', 'z', 'elev', 'rot', 'w', 'h', 'd', 'id', 'terkunci']);
const mm = (v: number) => Math.round(v * 1000) / 1000;
const sudut = (v: number) => ((Math.round(v * 1000) / 1000) % 360 + 360) % 360;
const faktor = (a: number, b: number) => (a > 1e-9 ? Math.round((b / a) * 1e6) / 1e6 : 1);
const sama = (a: number, b: number, tol: number) => Math.abs(a - b) <= tol;

function hanyaGeometri(a: Benda, b: Benda): boolean {
  const ra = a as unknown as Record<string, unknown>, rb = b as unknown as Record<string, unknown>;
  for (const k of new Set([...Object.keys(ra), ...Object.keys(rb)])) {
    if (GEOMETRI.has(k)) continue;
    if (!Object.is(ra[k], rb[k]) && JSON.stringify(ra[k]) !== JSON.stringify(rb[k])) return false;
  }
  return true;
}

function putarTitik(x: number, z: number, cx: number, cz: number, derajat: number): [number, number] {
  const r = (derajat * Math.PI) / 180, c = Math.cos(r), s = Math.sin(r), vx = x - cx, vz = z - cz;
  return [cx + vx * c + vz * s, cz - vx * s + vz * c];
}

export function deteksiTransformasi(pasangan: readonly (readonly [Benda, Benda])[]): Transformasi | null {
  if (!pasangan.length || pasangan.some(([a, b]) => !hanyaGeometri(a, b))) return null;
  const f = pasangan.map(([a, b]) => ({
    dx: b.x - a.x, dz: b.z - a.z, dElev: b.elev - a.elev, dRot: Math.round((((b.rot - a.rot + 540) % 360) - 180) * 1000) / 1000,
    sx: faktor(a.w, b.w), sy: faktor(a.h, b.h), sz: faktor(a.d, b.d),
  }));
  const [f0] = f;
  if (!f.every(x => sama(x.dRot, f0.dRot, 1e-3) && sama(x.sx, f0.sx, 1e-4) && sama(x.sy, f0.sy, 1e-4) && sama(x.sz, f0.sz, 1e-4) && sama(x.dElev, f0.dElev, 5e-4))) return null;
  const seragam = f.every(x => sama(x.dx, f0.dx, 5e-4) && sama(x.dz, f0.dz, 5e-4));
  const t: Transformasi = { dx: mm(f0.dx), dz: mm(f0.dz), dElev: mm(f0.dElev), dRot: f0.dRot, sx: f0.sx, sy: f0.sy, sz: f0.sz };
  if (seragam) return t.dx || t.dz || t.dElev || t.dRot || t.sx !== 1 || t.sy !== 1 || t.sz !== 1 ? t : null;
  if (!f0.dRot) return null;
  const [a, b] = pasangan[0], r = (f0.dRot * Math.PI) / 180, c = Math.cos(r), s = Math.sin(r), det = 2 - 2 * c;
  if (det < 1e-9) return null;
  const qx = b.x - (a.x * c + a.z * s), qz = b.z - (-a.x * s + a.z * c);
  const pusat: [number, number] = [mm(((1 - c) * qx + s * qz) / det), mm((-s * qx + (1 - c) * qz) / det)];
  const cocok = pasangan.every(([p, q]) => { const [x, z] = putarTitik(p.x, p.z, pusat[0], pusat[1], f0.dRot); return sama(x, q.x, 2e-3) && sama(z, q.z, 2e-3); });
  return cocok ? { ...t, dx: 0, dz: 0, pusat } : null;
}

export function terapkanTransformasi(b: Benda, t: Transformasi, batas: { x: number; z: number }): Benda {
  const [x, z] = t.pusat ? putarTitik(b.x, b.z, t.pusat[0], t.pusat[1], t.dRot) : [b.x + t.dx, b.z + t.dz];
  return {
    ...b, x: mm(Math.min(batas.x, Math.max(0, x))), z: mm(Math.min(batas.z, Math.max(0, z))), elev: mm(Math.max(0, b.elev + t.dElev)), rot: sudut(b.rot + t.dRot),
    ...(t.sx !== 1 ? { w: mm(b.w * t.sx) } : {}), ...(t.sy !== 1 ? { h: mm(b.h * t.sy) } : {}), ...(t.sz !== 1 ? { d: mm(b.d * t.sz) } : {}),
  };
}

export function labelTransformasi(t: Transformasi): string {
  const f = (v: number) => v.toLocaleString('id-ID', { maximumFractionDigits: 3 });
  const bagian: string[] = [];
  if (t.dx || t.dz || t.dElev) bagian.push(`geser ${[t.dx && `X ${f(t.dx)} m`, t.dz && `Z ${f(t.dz)} m`, t.dElev && `tinggi ${f(t.dElev)} m`].filter(Boolean).join(', ')}`);
  if (t.dRot) bagian.push(`putar ${f(t.dRot)}°${t.pusat ? ' (poros bersama)' : ''}`);
  if (t.sx !== 1 || t.sy !== 1 || t.sz !== 1) bagian.push(`skala ${[t.sx, t.sy, t.sz].map(v => `${f(v * 100)}%`).join(' × ')}`);
  return `${t.salin ? 'salin + ' : ''}${bagian.join(' · ')}`;
}
