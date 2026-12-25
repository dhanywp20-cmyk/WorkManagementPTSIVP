import { perangkatBaru } from './dok';
import { FOTO_PRODUK } from './katalog/foto-produk';
import { KATALOG, URUTAN_KELOMPOK, templatIkon, type TemplatPerangkat } from './katalog/inti';
import { perangkatDariTim, type ItemTim } from './katalog/tim';
import type { Perangkat } from './tipe';

export type SumberGanti = { k: string } | { tim: ItemTim };

const r2 = (v: number) => Math.round(v * 2) / 2;

export const perangkatPengganti = (s: SumberGanti): Perangkat => ('k' in s ? perangkatBaru(s.k, 0, 0) : perangkatDariTim(s.tim, 0, 0));

export function gantiUnit(lama: Perangkat, baru: Perangkat, tetapNama = false): Perangkat {
  const miring = Math.abs(lama.putar ?? 0) % 180 === 90;
  const w = miring ? baru.h : baru.w, h = miring ? baru.w : baru.h;
  return {
    ...baru,
    id: lama.id, no: lama.no, peran: lama.peran, qty: lama.qty, satuan: lama.satuan,
    nama: tetapNama ? lama.nama : baru.nama, ket: tetapNama ? lama.ket : baru.ket,
    x: r2(lama.x + (lama.w - w) / 2), y: r2(lama.y + (lama.h - h) / 2), w, h,
    gambar: undefined, foto: baru.foto, rasio: baru.rasio,
    putar: lama.putar, balikH: lama.balikH, balikV: lama.balikV, huruf: lama.huruf, labelDi: lama.labelDi, lebarLabel: lama.lebarLabel,
    grup: lama.grup, kunci: lama.kunci,
  };
}

export const templatSama = (t: TemplatPerangkat, p: Perangkat) =>
  t.ikon === p.ikon && !p.gambar && (t.foto ? FOTO_PRODUK[t.foto]?.src === p.foto : !p.foto);

export function daftarPengganti(p: Perangkat, cari: string): TemplatPerangkat[] {
  const q = cari.trim().toLowerCase();
  const cocok = q ? KATALOG.filter(t => `${t.nama} ${t.kategori} ${(t.saran ?? []).join(' ')}`.toLowerCase().includes(q)) : KATALOG;
  const kel = templatIkon(p.ikon)?.kelompok;
  const urut = (t: TemplatPerangkat) => (t.kelompok === kel ? -1 : URUTAN_KELOMPOK.indexOf(t.kelompok));
  return [...cocok].sort((a, b) => urut(a) - urut(b));
}

export const timCocok = (daftar: ItemTim[], cari: string) => {
  const q = cari.trim().toLowerCase();
  return q ? daftar.filter(t => `${t.nama} ${t.kategori} ${t.model}`.toLowerCase().includes(q)) : daftar;
};
