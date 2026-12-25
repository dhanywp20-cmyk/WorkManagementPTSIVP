import type { Benda, InstalasiProyektor } from '../tipe';

type Dasar = Pick<Benda, 'instalasi' | 'pasangProyektor'>;

export const LABEL_INSTALASI: Record<InstalasiProyektor, { pendek: string; menu: string }> = {
  ceiling: { pendek: 'Ceiling (terbalik)', menu: 'Front / Ceiling' },
  desktop: { pendek: 'Desktop (tegak)', menu: 'Front / Desktop' },
};

export const instalasiBawaan = (b: Pick<Benda, 'pasangProyektor'>): InstalasiProyektor => (b.pasangProyektor === 'meja' ? 'desktop' : 'ceiling');
export const instalasiDari = (b: Dasar): InstalasiProyektor => (b.instalasi === 'ceiling' || b.instalasi === 'desktop' ? b.instalasi : instalasiBawaan(b));
export const terbalikDari = (b: Dasar) => instalasiDari(b) === 'ceiling';
export const arahShiftV = (b: Dasar) => (terbalikDari(b) ? -1 : 1);
