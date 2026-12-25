export const SUDUT_LENGKUNG_UMUM = [2.5, 5, 7.5, 10, 15] as const;

export interface HasilLengkung {
  sudutTotal: number; radiusM: number; taliM: number; kedalamanM: number; permukaanM: number; penuh: boolean;
}

const RAD = Math.PI / 180;

export function hitungLengkung(kolom: number, lebarUnitM: number, sudutPerUnit: number): HasilLengkung {
  const N = Math.max(1, Math.round(kolom)), w = Math.max(0, lebarUnitM), permukaanM = N * w;
  if (!(sudutPerUnit > 0) || w <= 0) return { sudutTotal: 0, radiusM: Infinity, taliM: permukaanM, kedalamanM: 0, permukaanM, penuh: false };
  const sudutTotal = N * sudutPerUnit, R = w / (2 * Math.sin((sudutPerUnit * RAD) / 2));
  const setengah = (Math.min(sudutTotal, 360) * RAD) / 2;
  return {
    sudutTotal, radiusM: R, permukaanM, penuh: sudutTotal >= 360,
    taliM: sudutTotal >= 360 ? 0 : 2 * R * Math.sin(setengah),
    kedalamanM: R * (1 - Math.cos(setengah)),
  };
}

export function sudutUntukRadius(lebarUnitM: number, radiusM: number): number | null {
  if (!(radiusM > 0) || lebarUnitM <= 0 || radiusM < lebarUnitM / 2) return null;
  return (2 * Math.asin(lebarUnitM / (2 * radiusM))) / RAD;
}

export const sudutStandarTerdekat = (sudut: number) =>
  SUDUT_LENGKUNG_UMUM.reduce((a, b) => (Math.abs(b - sudut) < Math.abs(a - sudut) ? b : a), SUDUT_LENGKUNG_UMUM[0] as number);

export interface MasukanEnergi { dayaRataW: number; jamPerHari: number; hariPerBulan: number; tarifPerKWh: number }
export interface HasilEnergi { kWhHari: number; kWhBulan: number; kWhTahun: number; biayaBulan: number; biayaTahun: number }

export function biayaEnergi(m: MasukanEnergi): HasilEnergi {
  const jam = Math.min(24, Math.max(0, m.jamPerHari)), hari = Math.min(31, Math.max(0, m.hariPerBulan));
  const kWhHari = (Math.max(0, m.dayaRataW) * jam) / 1000, kWhBulan = kWhHari * hari, tarif = Math.max(0, m.tarifPerKWh);
  return { kWhHari, kWhBulan, kWhTahun: kWhBulan * 12, biayaBulan: kWhBulan * tarif, biayaTahun: kWhBulan * 12 * tarif };
}

export interface HasilKepadatan { pitchMm: number; pxPerM2: number; jarakRetinaM: number }

export function kepadatanPiksel(lebarM: number, resX: number, totalPx: number, luasM2: number): HasilKepadatan {
  const pitchMm = resX > 0 ? (lebarM * 1000) / resX : 0;
  return { pitchMm, pxPerM2: luasM2 > 0 ? totalPx / luasM2 : 0, jarakRetinaM: (pitchMm / Math.tan(RAD / 60)) / 1000 };
}
