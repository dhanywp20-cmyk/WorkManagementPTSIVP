import { idBaru } from './dok';
import type { DokSLD } from './tipe';

type Objek = { id: string; grup?: string; kunci?: boolean };
const semuaObjek = (d: DokSLD): Objek[] => [...d.perangkat, ...d.teks, ...(d.zona ?? []), ...(d.garisBebas ?? [])];
export const semuaIdObjek = (d: DokSLD) => semuaObjek(d).map(o => o.id);

export const bersihkanKelompok = (o: Record<string, unknown>): { grup?: string; kunci?: boolean } => ({
  ...(typeof o.grup === 'string' && /^[\w-]{1,40}$/.test(o.grup) ? { grup: o.grup } : {}),
  ...(o.kunci === true ? { kunci: true } : {}),
});

export function perluasGrup(d: DokSLD, ids: string[]): string[] {
  const obj = semuaObjek(d), grup = new Set(obj.filter(o => ids.includes(o.id) && o.grup).map(o => o.grup!));
  if (!grup.size) return ids;
  return [...new Set([...ids, ...obj.filter(o => o.grup && grup.has(o.grup)).map(o => o.id)])];
}

const ubahObjek = (d: DokSLD, ids: string[], f: <T extends Objek>(o: T) => T): DokSLD => {
  const s = new Set(ids), m = <T extends Objek>(xs: T[]) => xs.map(o => (s.has(o.id) ? f(o) : o));
  return { ...d, perangkat: m(d.perangkat), teks: m(d.teks), ...(d.zona ? { zona: m(d.zona) } : {}), ...(d.garisBebas ? { garisBebas: m(d.garisBebas) } : {}) };
};

export function kelompokkan(d: DokSLD, ids: string[]): DokSLD {
  const anggota = semuaObjek(d).filter(o => ids.includes(o.id));
  if (anggota.length < 2) return d;
  const g = idBaru('g');
  return ubahObjek(d, anggota.map(o => o.id), o => ({ ...o, grup: g }));
}

export const pisahkan = (d: DokSLD, ids: string[]): DokSLD => ubahObjek(d, ids, o => { const { grup: _g, ...sisa } = o; void _g; return sisa as typeof o; });

export const aturKunci = (d: DokSLD, ids: string[], kunci: boolean): DokSLD =>
  ubahObjek(d, ids, o => { if (kunci) return { ...o, kunci: true }; const { kunci: _k, ...sisa } = o; void _k; return sisa as typeof o; });

export const terkunci = (d: DokSLD, id: string) => semuaObjek(d).some(o => o.id === id && o.kunci);
export const adaGrup = (d: DokSLD, ids: string[]) => semuaObjek(d).some(o => ids.includes(o.id) && o.grup);
