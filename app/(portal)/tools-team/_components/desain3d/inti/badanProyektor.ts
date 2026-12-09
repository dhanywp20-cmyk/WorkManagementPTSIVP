import { keDunia, LENSA_MAJU_AWAL, lensaDatar, titikBadan } from './proyektor';
import type { Benda, SisiVent, Titik } from './tipe';

export const SISI_VENT: { v: SisiVent; l: string }[] = [
  { v: 'depan', l: 'Depan (sisi lensa)' }, { v: 'belakang', l: 'Belakang' }, { v: 'kiri', l: 'Kiri' },
  { v: 'kanan', l: 'Kanan' }, { v: 'atas', l: 'Atas' }, { v: 'bawah', l: 'Bawah' },
];
export const BADAN_AWAL = { plafon: { w: 0.44, h: 0.14, d: 0.36 }, meja: { w: 0.3, h: 0.09, d: 0.23 } } as const;

const r6 = (v: number) => Math.round(v * 1e6) / 1e6;
const SPEK_KOSONG = { lensaGeserX: undefined, lensaTinggi: undefined, ventBuang: undefined, ventMasuk: undefined };

export function badanDariKatalog(p: Benda, dm: readonly number[] | undefined, pr: number | undefined, sumber: string): Partial<Benda> {
  const sama = p.sumberBadan === sumber;
  if (!dm || dm.length < 3 || dm.some(v => !(v > 0))) {
    return { ...BADAN_AWAL[p.pasangProyektor === 'meja' ? 'meja' : 'plafon'], ...SPEK_KOSONG, lensaMaju: undefined, sumberBadan: undefined };
  }
  return {
    w: dm[0] / 1000, h: dm[1] / 1000, d: dm[2] / 1000, ...(sama ? {} : SPEK_KOSONG),
    lensaMaju: pr && pr > 0 ? pr / 1000 : undefined, sumberBadan: sumber,
  };
}

export function pasangBadan(lama: Benda, ubah: Partial<Benda>, plafon: number): Benda {
  const baru = { ...lama, ...ubah };
  if (baru.jenis !== 'proyektor' || baru.pasangProyektor === 'meja') return baru;
  return { ...baru, elev: r6(Math.min(Math.max(0, plafon - baru.h), Math.max(0, lama.elev + lama.h - baru.h))) };
}

const NORMAL: Record<SisiVent, Titik> = { depan: [0, 0, 1], belakang: [0, 0, -1], kiri: [-1, 0, 0], kanan: [1, 0, 0], atas: [0, 1, 0], bawah: [0, -1, 0] };

export function titikVent(b: Benda, sisi: SisiVent, panjang: number): { pusat: Titik; ujung: Titik } {
  const n = NORMAL[sisi], c: Titik = [(n[0] * b.w) / 2, b.h / 2 + (n[1] * b.h) / 2, (n[2] * b.d) / 2];
  const ujung: Titik = [c[0] + n[0] * panjang, c[1] + n[1] * panjang, c[2] + n[2] * panjang];
  return { pusat: keDunia(b, titikBadan(b, c)), ujung: keDunia(b, titikBadan(b, ujung)) };
}

export function lensaFisik(b: Benda): { muka: Titik[]; ujung: Titik[]; jari: number } {
  const [lx, ly, lz] = lensaDatar(b), jari = Math.min((b.h - (b.pasangProyektor === 'meja' ? Math.min(0.012, b.h * 0.12) : 0)) * 0.36, Math.max(0.05, b.w * 0.09));
  const lingkar = (z: number) => Array.from({ length: 16 }, (_, i) => {
    const a = (i / 16) * Math.PI * 2;
    return keDunia(b, titikBadan(b, [lx + Math.cos(a) * jari, ly + Math.sin(a) * jari, z]));
  });
  return { muka: lingkar(b.d / 2), ujung: lingkar(lz), jari };
}

export const tonjolLensa = (b: Pick<Benda, 'lensaMaju'>) => Math.max(0, b.lensaMaju ?? LENSA_MAJU_AWAL);
