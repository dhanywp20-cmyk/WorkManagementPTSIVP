import { badanResmi, type BadanResmi } from '@/lib/av/proyektor/badan-proyektor';
import { keDunia, LENSA_MAJU_AWAL, lensaDatar, titikBadan } from './inti';
import type { Benda, SisiVent, Titik } from '../tipe';

export { BADAN_RESMI, badanResmi, type BadanResmi, SISI_VENT } from '@/lib/av/proyektor/badan-proyektor';
export const BADAN_AWAL = { plafon: { w: 0.44, h: 0.14, d: 0.36 }, meja: { w: 0.3, h: 0.09, d: 0.23 } } as const;

const r6 = (v: number) => Math.round(v * 1e6) / 1e6;
const SPEK_KOSONG = { lensaGeserX: undefined, lensaTinggi: undefined, ventBuang: undefined, ventMasuk: undefined };

export function fisikResmi(r: BadanResmi, pr?: number): Partial<Benda> {
  const maju = r.maju ?? pr;
  return {
    w: r.dm[0] / 1000, h: r.dm[1] / 1000, d: r.dm[2] / 1000, lensaGeserX: r.lensa[0] / 1000, lensaTinggi: r.lensa[1] / 1000,
    lensaMaju: maju !== undefined && maju >= 0 ? maju / 1000 : undefined, ventMasuk: r.masuk, ventBuang: r.buang,
  };
}

export const resmiUntuk = (b: Pick<Benda, 'sumberBadan' | 'modelProduk' | 'nama'>) => badanResmi(b.sumberBadan, b.modelProduk, b.nama);

export function badanDariKatalog(p: Benda, dm: readonly number[] | undefined, pr: number | undefined, sumber: string, model?: string): Partial<Benda> {
  const sama = p.sumberBadan === sumber, resmi = badanResmi(model);
  if (resmi) return sama ? { lensaMaju: (resmi.maju ?? pr) !== undefined ? (resmi.maju ?? pr)! / 1000 : undefined } : { ...fisikResmi(resmi, pr), sumberBadan: sumber };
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
