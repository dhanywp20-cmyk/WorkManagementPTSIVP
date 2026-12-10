import type { EntriPustaka, JenisPustaka } from './pustaka';

export type Urutan = { k: string; naik: boolean } | null;
export interface Saring { k: string; min: string; maks: string; throwPerlu: string }
export const SARING_KOSONG: Saring = { k: '', min: '', maks: '', throwPerlu: '' };

const angka = (v: unknown): number | null => {
  if (typeof v === 'number') return Number.isFinite(v) ? v : null;
  if (typeof v !== 'string' || !v.trim()) return null;
  const n = Number(v.trim().replace(',', '.'));
  return Number.isFinite(n) ? n : null;
};

export const bidangAngka = (j: JenisPustaka) => j.bidang.filter(b => b.tipe === 'angka' && b.kolom);
export const punyaThrow = (j: JenisPustaka) => j.bidang.some(b => b.k === 'throwMin') && j.bidang.some(b => b.k === 'throwMaks');
export const saringAktif = (s: Saring) => !!((s.k && (angka(s.min) !== null || angka(s.maks) !== null)) || angka(s.throwPerlu) !== null);

export function saringEntri(daftar: EntriPustaka[], s: Saring): EntriPustaka[] {
  const min = angka(s.min), maks = angka(s.maks), tr = angka(s.throwPerlu);
  return daftar.filter(e => {
    if (s.k && (min !== null || maks !== null)) {
      const v = angka(e.data[s.k]);
      if (v === null || (min !== null && v < min) || (maks !== null && v > maks)) return false;
    }
    if (tr !== null) {
      const a = angka(e.data.throwMin), b = angka(e.data.throwMaks ?? e.data.throwMin);
      if (a === null || b === null || tr < Math.min(a, b) - 1e-9 || tr > Math.max(a, b) + 1e-9) return false;
    }
    return true;
  });
}

export function urutkanEntri(daftar: EntriPustaka[], j: JenisPustaka, u: Urutan): EntriPustaka[] {
  if (!u) return daftar;
  const b = j.bidang.find(x => x.k === u.k);
  const nilai = (e: EntriPustaka): number | string | null => {
    if (u.k === 'nama') return e.nama;
    const v = e.data[u.k];
    if (b?.tipe === 'angka') return angka(v);
    if (v === undefined || v === '') return null;
    return b?.tipe === 'pilih' ? (b.opsi?.find(o => o.v === String(v))?.l ?? String(v)) : String(v);
  };
  return [...daftar].sort((p, q) => {
    const x = nilai(p), y = nilai(q);
    if (x === null || y === null) return x === y ? 0 : x === null ? 1 : -1;
    const r = typeof x === 'number' && typeof y === 'number' ? x - y : String(x).localeCompare(String(y), 'id', { numeric: true, sensitivity: 'base' });
    return u.naik ? r : -r;
  });
}

export const urutBerikut = (u: Urutan, k: string): Urutan => (u?.k !== k ? { k, naik: true } : u.naik ? { k, naik: false } : null);
