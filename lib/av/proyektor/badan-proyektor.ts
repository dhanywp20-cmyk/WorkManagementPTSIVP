import data from '@/lib/data/badan-proyektor.json';

export type SisiVent = 'depan' | 'belakang' | 'kiri' | 'kanan' | 'atas' | 'bawah';
export const SISI_VENT: { v: SisiVent; l: string }[] = [
  { v: 'depan', l: 'Depan (sisi lensa)' }, { v: 'belakang', l: 'Belakang' }, { v: 'kiri', l: 'Kiri' },
  { v: 'kanan', l: 'Kanan' }, { v: 'atas', l: 'Atas' }, { v: 'bawah', l: 'Bawah' },
];
export const sisiVentSah = (v: unknown): SisiVent | undefined => SISI_VENT.find(s => s.v === v)?.v;

export interface BadanResmi {
  merek: string; model: string[]; dm: [number, number, number]; lensa: [number, number]; maju?: number;
  masuk: SisiVent; buang: SisiVent; sumber: string; url: string;
}

function sah(x: unknown): x is BadanResmi {
  const r = x as BadanResmi;
  return !!r && Array.isArray(r.model) && r.model.length > 0 && Array.isArray(r.dm) && r.dm.length === 3 && r.dm.every(v => v > 0)
    && Array.isArray(r.lensa) && r.lensa.length === 2 && Math.abs(r.lensa[0]) <= r.dm[0] / 2 && r.lensa[1] >= 0 && r.lensa[1] <= r.dm[1]
    && !!sisiVentSah(r.masuk) && !!sisiVentSah(r.buang) && typeof r.sumber === 'string' && r.sumber.length <= 80;
}

export const BADAN_RESMI: BadanResmi[] = (data.model as unknown[]).filter(sah);

const pola = (n: string) => new RegExp(`(^|[^A-Z0-9])${n.toUpperCase().replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}($|[^A-Z0-9])`);
const INDEKS = BADAN_RESMI.flatMap(r => r.model.map(n => ({ r, p: pola(n), n: n.length }))).sort((a, b) => b.n - a.n);

export function badanResmi(...teks: (string | undefined)[]): BadanResmi | undefined {
  for (const t of teks) {
    if (!t) continue;
    const u = t.toUpperCase(), hit = INDEKS.find(x => x.p.test(u));
    if (hit) return hit.r;
  }
  return undefined;
}
