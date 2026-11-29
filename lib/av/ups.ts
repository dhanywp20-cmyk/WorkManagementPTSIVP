export const PEUKERT_VRLA = 1.2;
export const JAM_RATING = 20;
export const KAPASITAS_AKHIR_UMUR = 0.8;

export interface BankBaterai { v: number; ah: number; seri: number; paralel: number }
export interface OpsiUPS { efisiensi?: number; peukert?: number; kapasitas?: number }

const bulat = (n: number) => Math.max(1, Math.round(n));

export function arusBaterai(bebanW: number, b: BankBaterai, efisiensi = 0.85): number {
  const vBank = Math.max(0, b.v) * bulat(b.seri);
  return vBank > 0 ? Math.max(0, bebanW) / (vBank * efisiensi) : Infinity;
}

export function runtimeUPS(bebanW: number, b: BankBaterai, o: OpsiUPS = {}) {
  const eff = o.efisiensi ?? 0.85, k = o.peukert ?? PEUKERT_VRLA;
  const vBank = Math.max(0, b.v) * bulat(b.seri);
  const ah = Math.max(0, b.ah) * bulat(b.paralel) * (o.kapasitas ?? 1);
  const arusA = arusBaterai(bebanW, b, eff);
  const dasar = { vBank, ahBank: ah, whBank: vBank * ah, arusA, cRate: ah > 0 ? arusA / ah : Infinity, baterai: bulat(b.seri) * bulat(b.paralel) };
  if (bebanW <= 0) return { ...dasar, menit: Infinity };
  if (!(ah > 0) || !Number.isFinite(arusA)) return { ...dasar, menit: 0 };
  return { ...dasar, menit: JAM_RATING * Math.pow(ah / (arusA * JAM_RATING), k) * 60 };
}

export function kebutuhanBank(menitTarget: number, bebanW: number, b: BankBaterai, o: OpsiUPS = {}) {
  const k = o.peukert ?? PEUKERT_VRLA, kap = o.kapasitas ?? 1;
  const arusA = arusBaterai(bebanW, b, o.efisiensi ?? 0.85);
  if (!(menitTarget > 0) || !(bebanW > 0) || !Number.isFinite(arusA)) return { ahPerString: 0, paralel: bulat(b.paralel), tambahBaterai: 0 };
  const ahPerString = (arusA * JAM_RATING * Math.pow(menitTarget / 60 / JAM_RATING, 1 / k)) / kap;
  const paralel = Math.max(1, Math.ceil(ahPerString / Math.max(0.1, b.ah) - 1e-9));
  return { ahPerString, paralel, tambahBaterai: Math.max(0, paralel - bulat(b.paralel)) * bulat(b.seri) };
}

export function bebanUPS(totalW: number, totalVA: number, upsVA: number, upsW: number) {
  const persen = Math.max(upsW > 0 ? (totalW / upsW) * 100 : 0, upsVA > 0 ? (totalVA / upsVA) * 100 : 0);
  return { persen, nada: (persen <= 80 ? 'baik' : persen <= 100 ? 'awas' : 'buruk') as 'baik' | 'awas' | 'buruk' };
}
