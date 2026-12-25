import type * as T from 'three';
import type { Bidikan } from './bidikan-proyektor';
import type { KonteksSinar } from './konteks-sinar';
import { ANGKAT, sePermukaan, type Kena } from './tembakan-sinar';

type Titik2 = { k: Kena; u: number; v: number; x?: 1 | 2 };

export interface JalaCahaya { pos: number[]; uv: number[]; warnaTitik: number[] }

export const quadKe = (P: number[], U: number[], W?: number[], warna?: T.Color) => (A: T.Vector3, B: T.Vector3, C: T.Vector3, Dd: T.Vector3, batas: number, u0: number, v0: number, u1: number, v1: number, k?: number[]) => {
  if (A.distanceTo(B) > batas || B.distanceTo(C) > batas || C.distanceTo(Dd) > batas || Dd.distanceTo(A) > batas) return;
  P.push(A.x, A.y, A.z, B.x, B.y, B.z, C.x, C.y, C.z, A.x, A.y, A.z, C.x, C.y, C.z, Dd.x, Dd.y, Dd.z);
  U.push(u0, v0, u1, v0, u1, v1, u0, v0, u1, v1, u0, v1);
  if (W && warna) for (const s of [0, 1, 2, 0, 2, 3]) { const f = k?.[s] ?? 1; W.push(warna.r * f, warna.g * f, warna.b * f); }
};

function buatPenerang({ sn, O, D }: Bidikan, pusatGambar: Kena | null) {
  const terang = (P: T.Vector3, n: T.Vector3 | null) => {
    const r = P.clone().sub(O), d2 = Math.max(0.01, r.lengthSq()); r.normalize();
    const cosA = Math.max(0.2, r.dot(D)), cosT = n ? Math.abs(r.dot(n)) : 1;
    return Math.max(0.05, cosT) / (cosA ** 3 * d2);
  };
  const terangAcuan = pusatGambar ? terang(pusatGambar.p, pusatGambar.n) : 1 / Math.max(0.25, sn.jarak ** 2);
  return (P: T.Vector3, n: T.Vector3 | null) => Math.min(1.4, Math.max(0.06, terang(P, n) / terangAcuan));
}

const satuSel = (q: (Kena | null)[]): q is Kena[] => q.every(x => !!x && x.id === q[0]!.id && sePermukaan(q[0]!, x));

const melengkung = (q: Kena[]) => {
  let c = 0, d = 1;
  for (let s = 0; s < 4; s++) {
    c = Math.max(c, q[s].p.distanceTo(q[(s + 1) % 4].p));
    if (q[s].n && q[0].n) d = Math.min(d, q[s].n!.dot(q[0].n!));
  }
  return (c * Math.acos(Math.min(1, d))) / 8 > ANGKAT * 0.5;
};

export function bangunJalaCahaya(k: KonteksSinar, b: Bidikan, warna: T.Color, pusatGambar: Kena | null): JalaCahaya {
  const { kasar, NX, NY, hitungBlend, diBenda, diBidang } = k;
  const { sinar } = k.k;
  const { p, O, Lp, rinci, tembakUV, keZona } = b;
  const { w1 } = Lp;
  const bolehZona = (id: string | null) => !p.maskBidang || diBidang(id);
  const bolehId = (id: string | null) => !diBenda(id) && bolehZona(id);
  const faktor = buatPenerang(b, pusatGambar);
  const pos: number[] = [], uv: number[] = [], warnaTitik: number[] = [];
  const quad = quadKe(pos, uv, warnaTitik, warna);
  const batasSel = (jarak: number, cos: number, bagi = 1) => ((jarak * w1) / (NX - 1) / bagi) * Math.max(6, 2.5 / Math.max(0.05, cos)) + 0.05;
  const isi = (q: Kena[], batas: number, u0: number, v0: number, u1: number, v1: number) => {
    if (q.some((x, s) => x.p.distanceTo(q[(s + 1) % 4].p) > batas)) return;
    const [A, B, C, Dd] = q.map(x => x.p), id = q[0].id;
    if (hitungBlend && bolehZona(id)) { keZona([q[0], q[1], q[2]], q[0].kunci); keZona([q[0], q[2], q[3]], q[0].kunci); }
    if (sinar && bolehId(id)) quad(A, B, C, Dd, Infinity, u0, v0, u1, v1, q.map(x => faktor(x.p, x.n)));
  };
  const LANGKAH_BAGI = 4, langkahBagi = kasar ? 2 : LANGKAH_BAGI, BAGI_MAKS = kasar ? 2 : 10, TEPAT = 0.002;
  const bagiDua = (a: number[], b: number[], kenaA: Kena, anggota: (x: Kena | null) => x is Kena): Titik2 => {
    let lo = 0, hi = 1, kenaLo = kenaA;
    const sudut = Math.hypot(b[0] - a[0], b[1] - a[1]) * w1;
    for (let n = 0; n < BAGI_MAKS; n++) {
      if (n >= langkahBagi && ((hi - lo) * sudut * kenaLo.p.distanceTo(O)) / Math.max(0.1, kenaLo.cos) < TEPAT) break;
      const t = (lo + hi) / 2, h = tembakUV(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t);
      if (anggota(h)) { lo = t; kenaLo = h; } else hi = t;
    }
    return { k: kenaLo, u: a[0] + (b[0] - a[0]) * lo, v: a[1] + (b[1] - a[1]) * lo };
  };
  const tepiHalus = (s4: (Kena | null)[], uvS: number[][], jarak: number, S: number) => {
    const sudah: Kena[] = [];
    for (const rep of s4) {
      if (!rep || sudah.some(x => x.id === rep.id && sePermukaan(x, rep))) continue;
      sudah.push(rep);
      const lampu = sinar && bolehId(rep.id), zon = hitungBlend && bolehZona(rep.id);
      if (!lampu && !zon) continue;
      const anggota = (x: Kena | null): x is Kena => !!x && x.id === rep.id && sePermukaan(rep, x);
      const dalam = s4.map(anggota);
      if (dalam[0] === dalam[2] && dalam[1] === dalam[3] && dalam[0] !== dalam[1]) continue;
      const poli: Titik2[] = [];
      for (let k = 0; k < 4; k++) {
        const k2 = (k + 1) % 4;
        if (dalam[k]) poli.push({ k: s4[k]!, u: uvS[k][0], v: uvS[k][1] });
        if (dalam[k] === dalam[k2]) continue;
        const [ia, ib] = dalam[k] ? [k, k2] : [k2, k];
        poli.push({ ...bagiDua(uvS[ia], uvS[ib], s4[ia]!, anggota), x: dalam[k] ? 1 : 2 });
      }
      const ie = poli.findIndex((p, s) => p.x === 1 && poli[(s + 1) % poli.length].x === 2);
      if (!kasar && ie >= 0) {
        const di = uvS.filter((_, k) => dalam[k]), A = [0, 1].map(s => di.reduce((t, x) => t + x[s], 0) / di.length);
        const ke = (s: number, d: number) => (Math.abs(d) < 1e-12 ? Infinity : ((d > 0 ? Math.max(uvS[0][s], uvS[2][s]) : Math.min(uvS[0][s], uvS[2][s])) - A[s]) / d);
        const E1 = poli[ie], E2 = poli[(ie + 1) % poli.length], baru: Titik2[] = [];
        for (const f of [0.25, 0.5, 0.75]) {
          const M = [E1.u + (E2.u - E1.u) * f, E1.v + (E2.v - E1.v) * f], d = [M[0] - A[0], M[1] - A[1]], t = Math.min(ke(0, d[0]), ke(1, d[1]));
          const B = [A[0] + d[0] * t, A[1] + d[1] * t], T = [M[0] + (B[0] - M[0]) * 0.1, M[1] + (B[1] - M[1]) * 0.1], hT = t > 1 && t < 1e6 ? tembakUV(T[0], T[1]) : null;
          if (anggota(hT)) baru.push(bagiDua(T, B, hT, anggota));
        }
        poli.splice(ie + 1, 0, ...baru);
      }
      if (poli.length < 3) continue;
      const batas = batasSel(jarak, Math.min(...poli.map(x => x.k.cos)), S);
      if (poli.some((x, s) => x.k.p.distanceTo(poli[(s + 1) % poli.length].k.p) > batas)) continue;
      const f = lampu ? poli.map(x => faktor(x.k.p, x.k.n)) : [];
      for (let s = 1; s + 1 < poli.length; s++) {
        if (zon) keZona([poli[0].k, poli[s].k, poli[s + 1].k], rep.kunci);
        if (lampu) for (const n of [0, s, s + 1]) {
          const P = poli[n].k.p;
          pos.push(P.x, P.y, P.z); uv.push(poli[n].u, poli[n].v); warnaTitik.push(warna.r * f[n], warna.g * f[n], warna.b * f[n]);
        }
      }
    }
  };
  const gu = (i: number) => i / (NX - 1), gv = (j: number) => j / (NY - 1), S_LENGKUNG = 8, S_TEPI = 4, KX = NX - 1;
  const selQ = (i: number, j: number) => [[i, j], [i + 1, j], [i + 1, j + 1], [i, j + 1]].map(([a, b]) => rinci[b * NX + a]);
  const campur = Array.from({ length: (NY - 1) * KX }, (_, s) => !satuSel(selQ(s % KX, Math.floor(s / KX))));
  const dekatTepi = (i: number, j: number) => [-1, 0, 1].some(b => [-1, 0, 1].some(a => i + a >= 0 && i + a < KX && j + b >= 0 && j + b < NY - 1 && campur[(j + b) * KX + i + a]));
  for (let j = 0; j < NY - 1; j++) for (let i = 0; i < NX - 1; i++) {
    const q = selQ(i, j), ada = q.filter((x): x is Kena => !!x);
    if (!ada.length) continue;
    const jarak = ada.reduce((s, x) => s + x.p.distanceTo(O), 0) / ada.length;
    const satu = satuSel(q), lengkung = satu && !kasar && melengkung(q);
    if (satu && !lengkung && (kasar || !dekatTepi(i, j))) { isi(q, batasSel(jarak, Math.min(...q.map(x => x.cos))), gu(i), gv(j), gu(i + 1), gv(j + 1)); continue; }
    if (kasar) { tepiHalus(q, [[gu(i), gv(j)], [gu(i + 1), gv(j)], [gu(i + 1), gv(j + 1)], [gu(i), gv(j + 1)]], jarak, 1); continue; }
    const S = lengkung ? S_LENGKUNG : S_TEPI, sub: (Kena | null)[] = [];
    for (let b = 0; b <= S; b++) for (let a = 0; a <= S; a++) sub.push(tembakUV(gu(i + a / S), gv(j + b / S)));
    const t = (a: number, b: number) => sub[b * (S + 1) + a];
    for (let b = 0; b < S; b++) for (let a = 0; a < S; a++) {
      const s4 = [t(a, b), t(a + 1, b), t(a + 1, b + 1), t(a, b + 1)];
      const u0 = gu(i + a / S), v0 = gv(j + b / S), u1 = gu(i + (a + 1) / S), v1 = gv(j + (b + 1) / S);
      if (satuSel(s4)) isi(s4, batasSel(jarak, Math.min(...s4.map(x => x.cos)), S), u0, v0, u1, v1);
      else tepiHalus(s4, [[u0, v0], [u1, v0], [u1, v1], [u0, v1]], jarak, S);
    }
  }
  return { pos, uv, warnaTitik };
}
