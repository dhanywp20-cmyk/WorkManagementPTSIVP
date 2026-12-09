export type V3 = [number, number, number];

export const UDARA = { kuat: 0.32, sisa: 0.2, jarakPudar: 1.1, bedaKedalaman: 1.12, warna: [1, 0.96, 0.88] as const };

export const kuatUdara = (lumen: number) => Math.min(1.3, Math.max(0.7, Math.sqrt(Math.max(0, lumen) / 4000)));

export function volumeSinar(U: V3, titik: (V3 | null)[], NX: number, NY: number, kuat = 1): { pos: number[]; warna: number[] } {
  const pos: number[] = [], warna: number[] = [];
  const [cr, cg, cb] = UDARA.warna;
  const jarak = (P: V3) => Math.hypot(P[0] - U[0], P[1] - U[1], P[2] - U[2]);
  const pada = (P: V3, d: number, t: number): V3 => [U[0] + ((P[0] - U[0]) * t) / d, U[1] + ((P[1] - U[1]) * t) / d, U[2] + ((P[2] - U[2]) * t) / d];
  const segitiga = (...t: [V3, number][]) => { for (const [P, a] of t) { pos.push(P[0], P[1], P[2]); warna.push(cr, cg, cb, a); } };
  const sisi = (A: V3 | null, B: V3 | null, per: number) => {
    if (!A || !B) return;
    const da = jarak(A), db = jarak(B);
    if (da < 1e-3 || db < 1e-3) return;
    const a = (d: number) => kuat * per * (UDARA.sisa + (1 - UDARA.sisa) * Math.exp(-d / UDARA.jarakPudar)), a0 = kuat * per;
    if (Math.max(da, db) / Math.min(da, db) < UDARA.bedaKedalaman) { segitiga([U, a0], [A, a(da)], [B, a(db)]); return; }
    const t = Math.min(da, db), [Pj, dj, Pp, dp] = da > db ? [A, da, B, db] : [B, db, A, da];
    const J = pada(Pj, dj, t), Q = pada(Pp, dp, t);
    segitiga([U, a0], [J, a(t)], [Q, a(t)]);
    segitiga([J, a(t)], [Pj, a(dj)], [Q, 0]);
  };
  for (let i = 0; i < NX; i++) for (let j = 0; j + 1 < NY; j++) sisi(titik[j * NX + i], titik[(j + 1) * NX + i], UDARA.kuat / NX);
  for (let j = 0; j < NY; j++) for (let i = 0; i + 1 < NX; i++) sisi(titik[j * NX + i], titik[j * NX + i + 1], UDARA.kuat / NY);
  return { pos, warna };
}
