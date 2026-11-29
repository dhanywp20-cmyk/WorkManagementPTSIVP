const F_MODULASI = [0.63, 0.8, 1, 1.25, 1.6, 2, 2.5, 3.15, 4, 5, 6.3, 8, 10, 12.5] as const;
const ALFA = [0.085, 0.127, 0.23, 0.233, 0.309, 0.224, 0.173] as const;
const BETA = [0.085, 0.078, 0.065, 0.011, 0.047, 0.095] as const;
export const OKTAF_STI = [125, 250, 500, 1000, 2000, 4000, 8000] as const;

export const ARAH_SPEAKER = [
  { v: '1', l: 'Omni / sumber bola (Q 1)' },
  { v: '2', l: 'Speaker plafon / dinding (Q 2)' },
  { v: '5', l: 'Speaker box 90° (Q 5)' },
  { v: '10', l: 'Speaker kolom / horn (Q 10)' },
  { v: '20', l: 'Line array (Q 20)' },
] as const;

export const TARGET_STI: Record<string, number> = { meeting: 0.64, kelas: 0.6, auditorium: 0.6, ibadah: 0.56 };
export const STI_EVAKUASI = 0.5;

export function jarakKritisM(volumeM3: number, rt60: number, q = 2, jumlahSpeaker = 1): number {
  return 0.057 * Math.sqrt((Math.max(0.5, q) * Math.max(0, volumeM3)) / (Math.max(0.05, rt60) * Math.max(1, jumlahSpeaker)));
}

export function mtf(fHz: number, rt60: number, rasioDR: number, snrDb: number): number {
  const a = (2 * Math.PI * fHz * Math.max(0, rt60)) / 13.8;
  const k = 1 / (1 + a * a);
  const r = Math.max(0, rasioDR);
  return Math.hypot(r + k, a * k) / (r + 1) / (1 + Math.pow(10, -snrDb / 10));
}

const ti = (m: number) => {
  const snr = 10 * Math.log10(Math.max(1e-12, m) / Math.max(1e-12, 1 - m));
  return (Math.min(15, Math.max(-15, snr)) + 15) / 30;
};

export function mtiOktaf(rt60: number, rasioDR: number, snrDb: number): number {
  return F_MODULASI.reduce((n, fm) => n + ti(mtf(fm, rt60, rasioDR, snrDb)), 0) / F_MODULASI.length;
}

export function stiDariMti(mti: readonly number[]): number {
  const m = OKTAF_STI.map((_, k) => Math.min(1, Math.max(0, mti[k] ?? 0)));
  const s = ALFA.reduce((n, a, k) => n + a * m[k], 0) - BETA.reduce((n, b, k) => n + b * Math.sqrt(m[k] * m[k + 1]), 0);
  return Math.min(1, Math.max(0, s));
}

const perOktaf = (x: number | readonly number[]) => OKTAF_STI.map((_, k) => (typeof x === 'number' ? x : x[k] ?? x[x.length - 1] ?? 0));

export interface MasukanSTI { volumeM3: number; rt60: number | readonly number[]; jarakM: number; q?: number; jumlahSpeaker?: number; snrDb: number | readonly number[] }

export function hitungSTI(m: MasukanSTI) {
  const rt = perOktaf(m.rt60), snr = perOktaf(m.snrDb);
  const dcM = jarakKritisM(m.volumeM3, rt[2], m.q ?? 2, m.jumlahSpeaker ?? 1);
  const rasioDR = (dcM / Math.max(0.1, m.jarakM)) ** 2;
  const mti = rt.map((t, k) => mtiOktaf(t, rasioDR, snr[k]));
  return {
    sti: stiDariMti(mti), mti, dcM, rasioDR, drDb: 10 * Math.log10(Math.max(1e-6, rasioDR)),
    stiTanpaBising: stiDariMti(rt.map(t => mtiOktaf(t, rasioDR, 99))),
    stiTanpaGema: stiDariMti(snr.map(s => mtiOktaf(0, rasioDR, s))),
  };
}

export function nilaiSTI(sti: number): { l: string; nada: 'baik' | 'awas' | 'buruk' } {
  if (sti >= 0.75) return { l: 'Sangat baik', nada: 'baik' };
  if (sti >= 0.6) return { l: 'Baik', nada: 'baik' };
  if (sti >= 0.45) return { l: 'Cukup', nada: 'awas' };
  if (sti >= 0.3) return { l: 'Buruk', nada: 'buruk' };
  return { l: 'Sangat buruk', nada: 'buruk' };
}

const KELAS_IEC = [[0.76, 'A+'], [0.72, 'A'], [0.68, 'B'], [0.64, 'C'], [0.6, 'D'], [0.56, 'E'], [0.52, 'F'], [0.48, 'G'], [0.44, 'H'], [0.4, 'I'], [0.36, 'J']] as const;

export function kelasSTI(sti: number): string {
  return KELAS_IEC.find(([b]) => sti >= b)?.[1] ?? 'U';
}

export function pembatasSTI(h: { stiTanpaBising: number; stiTanpaGema: number }): 'gema' | 'bising' | null {
  if (h.stiTanpaBising >= 0.75 && h.stiTanpaGema >= 0.75) return null;
  return h.stiTanpaBising <= h.stiTanpaGema ? 'gema' : 'bising';
}
