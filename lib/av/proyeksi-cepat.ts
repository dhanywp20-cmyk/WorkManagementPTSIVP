import { rentangJarakLempar } from './layar-proyektor';

export const RASIO_RESOLUSI: Readonly<Record<string, number>> = { XGA: 4 / 3, WXGA: 16 / 10, FHD: 16 / 9, WUXGA: 16 / 10, '4K': 16 / 9, '4KDCI': 4096 / 2160 };
const FT2_PER_M2 = 1 / 0.09290304, NIT_PER_FL = 3.4262591, M_PER_INCI = 0.0254;

export interface MasukanProyeksi {
  lumen: number; trMin: number; trMaks: number; b?: number; bTele?: number; rasio: number; gain: number;
  mode: 'lebar' | 'jarak'; lebarM: number; jarakM: number; shiftAtas?: number; shiftBawah?: number; shiftH?: number;
}
export interface UkuranGambar { lebarM: number; tinggiM: number; diagonalInci: number; nits: number; fL: number }
export interface HasilProyeksi { dekatM: number; jauhM: number; kecil: UkuranGambar; besar: UkuranGambar; shiftAtasM: number; shiftBawahM: number; shiftHM: number }

export function ukuranGambar(lebarM: number, rasio: number, lumen: number, gain: number): UkuranGambar {
  const tinggiM = lebarM / rasio;
  const fL = lebarM > 0 ? (lumen * gain) / (lebarM * tinggiM * FT2_PER_M2) : NaN;
  return { lebarM, tinggiM, diagonalInci: Math.hypot(lebarM, tinggiM) / M_PER_INCI, fL, nits: fL * NIT_PER_FL };
}

export function hitungProyeksi(m: MasukanProyeksi): HasilProyeksi {
  const b = m.b ?? 0, bTele = m.bTele ?? b;
  const trMin = Math.min(m.trMin, m.trMaks), trMaks = Math.max(m.trMin, m.trMaks);
  const lebarKecil = m.mode === 'lebar' ? m.lebarM : (m.jarakM + bTele) / trMaks;
  const lebarBesar = m.mode === 'lebar' ? m.lebarM : (m.jarakM + b) / trMin;
  const { dekatM, jauhM } = m.mode === 'lebar' ? rentangJarakLempar(m.lebarM, trMin, trMaks, b, bTele) : { dekatM: m.jarakM, jauhM: m.jarakM };
  const kecil = ukuranGambar(lebarKecil, m.rasio, m.lumen, m.gain), besar = ukuranGambar(lebarBesar, m.rasio, m.lumen, m.gain);
  return {
    dekatM, jauhM, kecil, besar,
    shiftAtasM: ((m.shiftAtas ?? 0) / 100) * besar.tinggiM, shiftBawahM: ((m.shiftBawah ?? 0) / 100) * besar.tinggiM, shiftHM: ((m.shiftH ?? 0) / 100) * besar.lebarM,
  };
}
