export type ModePasang = 'gantung' | 'tumpuk';
export interface MasukanLogistik {
  jumlahCab: number; kolom: number; baris: number; beratCab: number; lebarCabM: number;
  mode: ModePasang; sparePersen: number; isiCase: number; beratCaseKg: number;
  kolomPerBar: number; beratBarKg: number; barPerTitik: number; faktorAman: number;
}
export interface HasilLogistik {
  spare: number; cabKirim: number; jumlahCase: number; bar: number; titik: number;
  beratLayarKg: number; beratBarTotalKg: number; bebanGantungKg: number; bebanPerTitikKg: number; bebanKolomKg: number;
  hoistKg: number | null; beratKirimKg: number;
}

export const HOIST_STANDAR_KG = [250, 500, 1000, 2000] as const;

export const isiCaseAwal = (lebarCabM: number, tinggiCabM: number) => (lebarCabM * tinggiCabM <= 0.3 ? 6 : 4);
export const kolomPerBarAwal = (lebarCabM: number) => Math.max(1, Math.round(1 / Math.max(0.1, lebarCabM)));

const bulat = (n: number, min = 0) => Math.max(min, Math.round(Number.isFinite(n) ? n : min));

export function hitungLogistik(m: MasukanLogistik): HasilLogistik {
  const jumlahCab = bulat(m.jumlahCab), kolom = bulat(m.kolom, 1), baris = bulat(m.baris, 1);
  const spare = Math.ceil((jumlahCab * Math.max(0, m.sparePersen)) / 100);
  const cabKirim = jumlahCab + spare;
  const jumlahCase = Math.ceil(cabKirim / bulat(m.isiCase, 1));
  const bar = Math.ceil(kolom / bulat(m.kolomPerBar, 1));
  const gantung = m.mode === 'gantung';
  const titik = gantung ? Math.ceil(bar / bulat(m.barPerTitik, 1)) : 0;
  const beratLayarKg = jumlahCab * Math.max(0, m.beratCab);
  const beratBarTotalKg = bar * Math.max(0, m.beratBarKg);
  const bebanGantungKg = beratLayarKg + beratBarTotalKg;
  const bebanPerTitikKg = titik ? bebanGantungKg / titik : 0;
  const perlu = bebanPerTitikKg * Math.max(1, m.faktorAman);
  const hoistKg = gantung ? (HOIST_STANDAR_KG.find(h => h >= perlu) ?? null) : null;
  return {
    spare, cabKirim, jumlahCase, bar, titik, beratLayarKg, beratBarTotalKg, bebanGantungKg, bebanPerTitikKg,
    bebanKolomKg: baris * Math.max(0, m.beratCab),
    hoistKg, beratKirimKg: cabKirim * Math.max(0, m.beratCab) + jumlahCase * Math.max(0, m.beratCaseKg) + beratBarTotalKg,
  };
}
