import type { Pandangan, Titik } from './tipe';

export const MAKS_PANDANGAN = 12, MAKS_NAMA_PANDANGAN = 40;

const titikSah = (t: unknown): t is Titik => Array.isArray(t) && t.length === 3 && t.every(n => typeof n === 'number' && Number.isFinite(n) && Math.abs(n) < 1000);
const r3 = (t: Titik): Titik => [Math.round(t[0] * 1000) / 1000, Math.round(t[1] * 1000) / 1000, Math.round(t[2] * 1000) / 1000];
const namaSah = (v: string) => v.replace(/\s+/g, ' ').trim().slice(0, MAKS_NAMA_PANDANGAN);

export function pandanganSah(x: unknown): Pandangan[] {
  if (!Array.isArray(x)) return [];
  return x.slice(0, MAKS_PANDANGAN).flatMap(v => {
    const o = v as Partial<Pandangan>;
    if (typeof o?.id !== 'string' || !titikSah(o.pos) || !titikSah(o.target)) return [];
    return [{ id: o.id.slice(0, 40), nama: (typeof o.nama === 'string' && namaSah(o.nama)) || 'Pandangan', pos: o.pos, target: o.target }];
  });
}

export function namaPandanganBaru(d: Pandangan[]): string {
  let i = d.length + 1;
  while (d.some(p => p.nama === `Pandangan ${i}`)) i++;
  return `Pandangan ${i}`;
}

export function tambahPandangan(d: Pandangan[], v: { id: string; nama?: string; pos: Titik; target: Titik }): Pandangan[] {
  if (d.length >= MAKS_PANDANGAN) return d;
  return [...d, { id: v.id, nama: namaSah(v.nama ?? '') || namaPandanganBaru(d), pos: r3(v.pos), target: r3(v.target) }];
}

export const perbaruiPandangan = (d: Pandangan[], id: string, pos: Titik, target: Titik): Pandangan[] =>
  d.map(p => (p.id === id ? { ...p, pos: r3(pos), target: r3(target) } : p));

export const hapusPandangan = (d: Pandangan[], id: string): Pandangan[] => d.filter(p => p.id !== id);

export const dariBawah = (p: Pandangan) => p.pos[1] < p.target[1];
