import type { RuangLED } from '../ruang';

export interface LayarPanggung {
  nama: string;
  lebar: number;
  tinggi: number;
  kolom: number;
  baris: number;
}

export interface KotakLayar extends LayarPanggung {
  x: number; y: number; w: number; h: number;
}

export const TINGGI_ORANG = 1.7;
const ZONA_ORANG = 1.5;
const ZONA_ORANG_KOMPAK = 2.4;
const JARAK_LAYAR = 0.4;
export const VB_W = 1000;
export const VB_W_KOMPAK = 520;
const M = { kiri: 40, kanan: 150, atas: 86, bawah: 64, garis: 40, tinggi: 46 };
const M_KOMPAK = { kiri: 18, kanan: 40, atas: 76, bawah: 72, garis: 24, tinggi: 20 };
const TINGGI_MAKS = 400;
const TINGGI_MAKS_KOMPAK = 300;
const HURUF_KOMPAK = 1.5;

export function susunPanggung(layar: LayarPanggung[], ruang: RuangLED, kompak = false) {
  const vbW = kompak ? VB_W_KOMPAK : VB_W, m = kompak ? M_KOMPAK : M, zona = kompak ? ZONA_ORANG_KOMPAK : ZONA_ORANG;
  const totalW = layar.reduce((a, l) => a + l.lebar, 0) + JARAK_LAYAR * Math.max(0, layar.length - 1);
  const maksH = Math.max(...layar.map(l => l.tinggi));
  const dindingW = Math.max(ruang.lebar, totalW + 0.2);
  const dindingH = Math.max(ruang.tinggi, ruang.elevasi + maksH + 0.1, TINGGI_ORANG + 0.2);
  const spanX = dindingW + zona;
  const lebarIsi = vbW - m.kiri - m.kanan;
  const s = Math.min(lebarIsi / spanX, (kompak ? TINGGI_MAKS_KOMPAK : TINGGI_MAKS) / dindingH);
  const x0 = m.kiri + (lebarIsi - spanX * s) / 2;
  const X = (v: number) => x0 + (v + zona) * s;
  const Y = (v: number) => m.atas + (dindingH - v) * s;
  const vbH = m.atas + dindingH * s + m.bawah;
  let kiri = (dindingW - totalW) / 2;
  const kotak: KotakLayar[] = layar.map(l => {
    const k = { ...l, x: X(kiri), y: Y(ruang.elevasi + l.tinggi), w: l.lebar * s, h: l.tinggi * s };
    kiri += l.lebar + JARAK_LAYAR;
    return k;
  });
  const orang = { x: X(-zona / 2 - 0.1), y: Y(0), s };
  return {
    s, X, Y, vbW, vbH, dindingW, dindingH, kotak, orang, kompak,
    huruf: kompak ? HURUF_KOMPAK : 1,
    dinding: { x: X(0), y: Y(dindingH), w: dindingW * s, h: dindingH * s },
    garisAtas: m.atas - m.garis,
    kananDinding: X(dindingW),
    xTinggi: X(dindingW) + m.tinggi,
  };
}

export type Panggung = ReturnType<typeof susunPanggung>;

export const SILUET = 'M-6 21L6 21L8 25Q19 26 21 33L24 70Q25 84 22 92L19 92L17 72L15 46L14 92L12 166Q12 170 7 170L2 170L1 100L-1 100L-2 170L-7 170Q-12 170 -12 166L-14 92L-15 46L-17 72L-19 92L-22 92Q-25 84 -24 70L-21 33Q-19 26 -8 25Z';

export const KE_KAKI = 3.28084;

export function teksUkur(m: number, satuan: 'm' | 'ft') {
  const v = satuan === 'ft' ? m * KE_KAKI : m;
  return `${v.toLocaleString('id-ID', { maximumFractionDigits: 2 })} ${satuan}`;
}
