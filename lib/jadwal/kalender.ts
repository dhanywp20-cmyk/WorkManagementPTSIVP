export interface SelKalender { ds: string; hari: number; bulanIni: boolean }
export interface JadwalKalender {
  id: string; due_date: string; due_time?: string | null; status: string; assign_name?: string | null; installer_name?: string | null; project_name?: string;
}
export interface Bentrok { orang: string; lawan: string[] }

const dua = (n: number) => String(n).padStart(2, '0');
export const tglTeks = (d: Date) => `${d.getFullYear()}-${dua(d.getMonth() + 1)}-${dua(d.getDate())}`;

export function selBulan(tahun: number, bulan: number): SelKalender[] {
  const awal = new Date(tahun, bulan, 1);
  const geser = (awal.getDay() + 6) % 7;
  const akhir = new Date(tahun, bulan + 1, 0).getDate();
  const baris = Math.ceil((geser + akhir) / 7);
  return Array.from({ length: baris * 7 }, (_, i) => {
    const d = new Date(tahun, bulan, i - geser + 1);
    return { ds: tglTeks(d), hari: d.getDate(), bulanIni: d.getMonth() === bulan };
  });
}

export const menitDari = (jam?: string | null): number | null => {
  const m = /^(\d{1,2})[:.](\d{2})/.exec(jam ?? '');
  return m ? Number(m[1]) * 60 + Number(m[2]) : null;
};

export const orangJadwal = (j: JadwalKalender): string[] => {
  const nama = [j.assign_name, j.installer_name].flatMap(x => (x ?? '').split(/[,&/]| dan /i)).map(x => x.trim()).filter(Boolean);
  return nama.filter((x, i) => nama.findIndex(y => y.toLowerCase() === x.toLowerCase()) === i);
};

export function cariBentrok<T extends JadwalKalender>(jadwal: T[], jarakMenit = 90): Map<string, Bentrok[]> {
  const hasil = new Map<string, Bentrok[]>();
  const grup = new Map<string, { j: T; orang: string; t: number }[]>();
  for (const j of jadwal) {
    const t = menitDari(j.due_time);
    if (j.status !== 'pending' || t === null || !j.due_date) continue;
    for (const o of orangJadwal(j)) {
      const k = `${j.due_date}|${o.toLowerCase()}`;
      grup.set(k, [...(grup.get(k) ?? []), { j, orang: o, t }]);
    }
  }
  for (const isi of grup.values()) {
    for (const a of isi) {
      const lawan = isi.filter(b => b.j.id !== a.j.id && Math.abs(b.t - a.t) < jarakMenit).map(b => b.j.id);
      if (lawan.length) hasil.set(a.j.id, [...(hasil.get(a.j.id) ?? []), { orang: a.orang, lawan }]);
    }
  }
  return hasil;
}

export function urutJam<T extends JadwalKalender>(a: T, b: T): number {
  return (menitDari(a.due_time) ?? 24 * 60) - (menitDari(b.due_time) ?? 24 * 60);
}
