import { idBaru } from './perangkat/katalog';
import { sinarProyektor } from './proyektor/inti';
import { tapak } from './ruang/tata';
import type { Benda, Kotak, Ruang, SisiDinding } from './tipe';


const mm = (v: number) => Math.round(v * 1000) / 1000;
const sudut = (v: number) => ((Math.round(v * 1000) / 1000) % 360 + 360) % 360;

export interface BingkaiDinding {
  sisi: SisiDinding;
  o: [number, number];
  kanan: [number, number];
  masuk: [number, number];
  panjang: number;
  dalam: number;
  rot: number;
}

export const SISI_DINDING: SisiDinding[] = ['depan', 'kanan', 'belakang', 'kiri'];

export function bingkaiDinding(k: Kotak, sisi: SisiDinding): BingkaiDinding {
  const cx = k.x0 + k.p / 2, cz = k.l / 2;
  switch (sisi) {
    case 'depan': return { sisi, o: [cx, 0], kanan: [1, 0], masuk: [0, 1], panjang: k.p, dalam: k.l, rot: 0 };
    case 'belakang': return { sisi, o: [cx, k.l], kanan: [-1, 0], masuk: [0, -1], panjang: k.p, dalam: k.l, rot: 180 };
    case 'kiri': return { sisi, o: [k.x0, cz], kanan: [0, -1], masuk: [1, 0], panjang: k.l, dalam: k.p, rot: 90 };
    case 'kanan': return { sisi, o: [k.x0 + k.p, cz], kanan: [0, 1], masuk: [-1, 0], panjang: k.l, dalam: k.p, rot: 270 };
  }
}

const arahHadap = (b: Pick<Benda, 'rot'>): [number, number] => {
  const r = (b.rot * Math.PI) / 180;
  return [Math.sin(r), Math.cos(r)];
};

export function dindingAcuan(b: Benda, k: Kotak): SisiDinding {
  const [hx, hz] = arahHadap(b);
  const cocok = (vx: number, vz: number) => SISI_DINDING.reduce((m, s) => {
    const f = bingkaiDinding(k, s), d = -(f.masuk[0] * vx + f.masuk[1] * vz);
    return d > m.d ? { s, d } : m;
  }, { s: 'depan' as SisiDinding, d: -Infinity }).s;
  if (b.jenis === 'proyektor') return cocok(hx, hz);
  const jarak = (s: SisiDinding) => { const f = bingkaiDinding(k, s); return (b.x - f.o[0]) * f.masuk[0] + (b.z - f.o[1]) * f.masuk[1]; };
  const belakang = cocok(-hx, -hz);
  if (jarak(belakang) <= Math.max(0.6, b.d + 0.4)) return belakang;
  return SISI_DINDING.reduce((m, s) => (jarak(s) < jarak(m) ? s : m), 'depan' as SisiDinding);
}

export function sasaranProyektor(p: Benda, benda: Benda[], ruang: Ruang): Benda | null {
  if (p.jenis !== 'proyektor') return null;
  const l = sinarProyektor(p, benda, ruang).layar;
  return l ?? null;
}

export interface HasilTransformasi { benda: Benda[]; baru: Benda[]; dijepit: number }

const lengkapiTautan = (peta: Map<string, string>, b: Benda): Benda =>
  b.layarTujuan && peta.has(b.layarTujuan) ? { ...b, layarTujuan: peta.get(b.layarTujuan) } : b;

export function idDenganSasaran(benda: Benda[], ids: string[], ruang: Ruang, ikutLayar: boolean): string[] {
  const hasil = new Set(ids);
  if (!ikutLayar) return [...hasil];
  for (const id of ids) {
    const p = benda.find(b => b.id === id);
    if (!p || p.jenis !== 'proyektor') continue;
    const l = sasaranProyektor(p, benda, ruang);
    if (l && !l.terkunci) hasil.add(l.id);
  }
  return [...hasil];
}

export function keDinding(benda: Benda[], ids: string[], k: Kotak, dari: SisiDinding, ke: SisiDinding, salin = true): HasilTransformasi {
  const A = bingkaiDinding(k, dari), B = bingkaiDinding(k, ke), dRot = B.rot - A.rot;
  const set = new Set(ids), peta = new Map<string, string>();
  let dijepit = 0;
  const pindah = (b: Benda): Benda => {
    const vx = b.x - A.o[0], vz = b.z - A.o[1];
    const s = vx * A.kanan[0] + vz * A.kanan[1], n = vx * A.masuk[0] + vz * A.masuk[1];
    const rot = sudut(b.rot + dRot);
    const t = tapak({ ...b, rot: rot - B.rot });
    const setengah = Math.max(0, B.panjang / 2 - (t.x1 - t.x0) / 2);
    const s2 = Math.min(setengah, Math.max(-setengah, s));
    const nMaks = Math.max(0, B.dalam - (b.jenis === 'proyektor' ? 0.2 : (t.z1 - t.z0) / 2));
    const n2 = Math.min(nMaks, n);
    if (Math.abs(s2 - s) > 0.001 || Math.abs(n2 - n) > 0.001) dijepit++;
    return { ...b, x: mm(B.o[0] + s2 * B.kanan[0] + n2 * B.masuk[0]), z: mm(B.o[1] + s2 * B.kanan[1] + n2 * B.masuk[1]), rot };
  };
  const dipilih = benda.filter(b => set.has(b.id) && (salin || !b.terkunci));
  if (!salin) {
    const hasil = benda.map(b => (set.has(b.id) && !b.terkunci ? pindah(b) : b));
    return { benda: hasil, baru: hasil.filter(b => set.has(b.id)), dijepit };
  }
  for (const b of dipilih) peta.set(b.id, idBaru());
  const baru = dipilih.map(b => lengkapiTautan(peta, { ...pindah(b), id: peta.get(b.id)!, terkunci: undefined }));
  return { benda: [...benda, ...baru], baru, dijepit };
}

export type SumbuCermin = 'x' | 'z';

export function cermin(benda: Benda[], ids: string[], k: Kotak, sumbu: SumbuCermin, salin = true, poros?: number): HasilTransformasi {
  const c = poros ?? (sumbu === 'x' ? k.x0 + k.p / 2 : k.l / 2);
  const set = new Set(ids), peta = new Map<string, string>();
  const balik = (b: Benda): Benda => {
    const rot = sumbu === 'x' ? sudut(-b.rot) : sudut(180 - b.rot);
    const lensa: Partial<Benda> = b.jenis === 'proyektor'
      ? { ...(b.geserLensaH ? { geserLensaH: -b.geserLensaH } : {}), ...(b.roll ? { roll: -b.roll } : {}) } : {};
    return sumbu === 'x' ? { ...b, ...lensa, x: mm(2 * c - b.x), rot } : { ...b, ...lensa, z: mm(2 * c - b.z), rot };
  };
  if (!salin) {
    const hasil = benda.map(b => (set.has(b.id) && !b.terkunci ? balik(b) : b));
    return { benda: hasil, baru: hasil.filter(b => set.has(b.id)), dijepit: 0 };
  }
  const dipilih = benda.filter(b => set.has(b.id));
  for (const b of dipilih) peta.set(b.id, idBaru());
  const baru = dipilih.map(b => lengkapiTautan(peta, { ...balik(b), id: peta.get(b.id)!, terkunci: undefined }));
  return { benda: [...benda, ...baru], baru, dijepit: 0 };
}

export const MAKS_MELINGKAR = 72;

export function larikMelingkar(b: Benda, pusat: [number, number], jumlah: number, busur = 360, hadap = true): Benda[] {
  const n = Math.max(2, Math.min(MAKS_MELINGKAR, Math.round(jumlah)));
  const dx = b.x - pusat[0], dz = b.z - pusat[1];
  if (Math.hypot(dx, dz) < 1e-6) return [];
  const penuh = Math.abs(busur) >= 359.999;
  const langkah = (busur / (penuh ? n : n - 1)) * (Math.PI / 180);
  const hasil: Benda[] = [];
  for (let i = 1; i < n; i++) {
    const a = langkah * i, c = Math.cos(a), s = Math.sin(a);
    const x = pusat[0] + dx * c + dz * s, z = pusat[1] - dx * s + dz * c;
    hasil.push({ ...b, id: idBaru(), x: mm(x), z: mm(z), rot: hadap ? sudut(b.rot + (a * 180) / Math.PI) : b.rot, terkunci: undefined });
  }
  return hasil;
}

export interface Langkah { dx: number; dz: number; dElev: number; dRot: number }
export function selisihLangkah(asal: Benda, hasil: Benda): Langkah {
  return { dx: mm(hasil.x - asal.x), dz: mm(hasil.z - asal.z), dElev: mm(hasil.elev - asal.elev), dRot: Math.round(((hasil.rot - asal.rot + 540) % 360) - 180) };
}
export function terapkanLangkah(b: Benda, l: Langkah, batas: { x: number; z: number }): Benda {
  return {
    ...b, id: idBaru(), terkunci: undefined,
    x: mm(Math.min(batas.x, Math.max(0, b.x + l.dx))), z: mm(Math.min(batas.z, Math.max(0, b.z + l.dz))),
    elev: mm(Math.max(0, b.elev + l.dElev)), rot: sudut(b.rot + l.dRot),
  };
}
