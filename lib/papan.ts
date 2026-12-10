const MENIT = 60_000, JAM = 60 * MENIT, HARI = 24 * JAM;

export interface KolomData<T> { k: string; judul: string; warna: string; isi: T[] }
export interface DefKolom { k: string; judul: string; warna: string; cocok?: string[] }

export function umurMs(iso: string | null | undefined, kini = Date.now()): number | null {
  const t = iso ? Date.parse(iso) : NaN;
  return Number.isFinite(t) ? Math.max(0, kini - t) : null;
}

export function teksUmur(ms: number | null): string {
  if (ms === null) return '-';
  if (ms < JAM) return `${Math.max(1, Math.round(ms / MENIT))} mnt`;
  if (ms < HARI) return `${Math.floor(ms / JAM)} jam`;
  const h = Math.floor(ms / HARI);
  if (h < 14) return `${h} hari`;
  if (h < 60) return `${Math.floor(h / 7)} mgg`;
  return `${Math.floor(h / 30)} bln`;
}

const tglLokal = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();

export function sisaHari(tanggal: string | null | undefined, kini = new Date()): number | null {
  if (!tanggal) return null;
  const d = /^\d{4}-\d{2}-\d{2}$/.test(tanggal) ? new Date(`${tanggal}T00:00:00`) : new Date(tanggal);
  return Number.isNaN(d.getTime()) ? null : Math.round((tglLokal(d) - tglLokal(kini)) / HARI);
}

export function teksSisa(h: number | null): string {
  if (h === null) return 'tanpa tenggat';
  if (h === 0) return 'hari ini';
  if (h === 1) return 'besok';
  return h < 0 ? `telat ${-h} hari` : `${h} hari lagi`;
}

const LAIN = { k: 'lain', judul: 'Lainnya', warna: '#64748b' };

export function kelompokkanKolom<T>(isi: T[], status: (x: T) => string, def: DefKolom[], lain: Omit<DefKolom, 'cocok'> = LAIN): KolomData<T>[] {
  const kolom = def.map(d => ({ k: d.k, judul: d.judul, warna: d.warna, isi: [] as T[] }));
  const sisa: T[] = [];
  for (const x of isi) {
    const s = status(x);
    const i = def.findIndex(d => (d.cocok ?? [d.k]).includes(s));
    if (i >= 0) kolom[i].isi.push(x); else sisa.push(x);
  }
  return sisa.length ? [...kolom, { ...lain, isi: sisa }] : kolom;
}
