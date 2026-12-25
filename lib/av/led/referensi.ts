import type { RefLED } from '@/lib/tools/desain-ruang';
import { BRAND_LED, brandModul, MODUL_LED, SENDING_CARD, VIDEO_PROCESSOR } from '../hitung/inti';
import { type Butir, butirDari, type JenisRef, kunciSetara, LABEL_JENIS, namaButir, type Peta, petakan, sama, susun } from './referensi-butir';
import { bedakanNama, cariKembar, spekSama } from './referensi-kembar';

export const BAWAAN_REF_LED: RefLED = { modul: MODUL_LED, kartu: SENDING_CARD, vp: VIDEO_PROCESSOR, brand: BRAND_LED };

const VP_SUSULAN = VIDEO_PROCESSOR.filter(h => /^H[259] \(H_/.test(h.nama));
const VP_USANG = new Set(['h2', 'h5', 'h9']);

export function lengkapiRefLama(r: RefLED): RefLED {
  const vp = r.vp.filter(h => !VP_USANG.has(h.nama.trim().toLowerCase()));
  const ada = new Set(vp.map(h => h.nama.trim().toLowerCase()));
  const kurang = VP_SUSULAN.filter(h => !ada.has(h.nama.toLowerCase()));
  if (!kurang.length && vp.length === r.vp.length) return r;
  return { ...r, vp: [...vp, ...kurang].slice(0, 200) };
}

export type { JenisRef } from './referensi-butir';

export function kunciBaris(r: RefLED): Record<JenisRef, string[]> {
  const k: Record<JenisRef, string[]> = { brand: [], modul: [], kartu: [], vp: [] };
  for (const [kunci, b] of petakan(r)) k[b.jenis].push(kunci);
  return k;
}

export interface Selisih { tambah: number; ubah: number; hapus: number; total: number }

export function selisihRef(dari: RefLED, ke: RefLED): Selisih {
  const A = petakan(dari), B = petakan(ke);
  const s = { tambah: 0, ubah: 0, hapus: 0, total: 0 };
  for (const [k, b] of B) { const a = A.get(k); if (!a) s.tambah++; else if (!sama(a, b)) s.ubah++; }
  for (const k of A.keys()) if (!B.has(k)) s.hapus++;
  s.total = s.tambah + s.ubah + s.hapus;
  return s;
}

export function gabungPerubahan({ dasar, isi, sekarang, lama = false }: { dasar: RefLED; isi: RefLED; sekarang: RefLED; lama?: boolean }): RefLED {
  const D = petakan(dasar), I = petakan(isi), S = petakan(sekarang);
  const hasil: Peta = new Map(), ada = new Map([...I.values(), ...S.values()].map(b => [kunciSetara(b), b]));
  for (const [k, v] of I) {
    const d = D.get(k), s = S.get(k);
    if (sama(v, d)) { if (s) hasil.set(k, s); continue; }
    if (!d && s && !spekSama(s, v)) {
      const baru = bedakanNama(v, s, ada);
      hasil.set(k, s);
      if (baru) { ada.set(kunciSetara(baru), baru); hasil.set(`${baru.jenis}:${namaButir(baru)}`, baru); }
      continue;
    }
    const timMenang = lama && !!s && (!d || !sama(s, d));
    hasil.set(k, timMenang ? s : v);
  }
  for (const [k, s] of S) {
    if (hasil.has(k) || I.has(k)) continue;
    const d = D.get(k);
    if (!d || lama || !sama(s, d)) hasil.set(k, s);
  }
  if (!selisihRef(dasar, sekarang).total) return susun(hasil.values());
  const urut: Butir[] = [];
  for (const k of S.keys()) { const b = hasil.get(k); if (b) urut.push(b); }
  for (const [k, b] of hasil) if (!S.has(k)) urut.push(b);
  return susun(urut);
}

export interface PemilikRef { id: string; nama: string }

export function terapkanHak({ sekarang, gabung, bolehUbah }: { sekarang: RefLED; gabung: RefLED; bolehUbah: (kunci: string) => boolean }): { hasil: RefLED; dilewati: number } {
  const S = petakan(sekarang), G = petakan(gabung);
  let dilewati = 0;
  const hasil: Butir[] = [];
  for (const [k, g] of G) {
    const s = S.get(k);
    if (s && !sama(s, g) && !bolehUbah(k)) { dilewati++; hasil.push(s); } else hasil.push(g);
  }
  for (const [k, s] of S) if (!G.has(k) && !bolehUbah(k)) { dilewati++; hasil.push(s); }
  return { hasil: susun(hasil), dilewati };
}

export function pemilikBaru(sekarang: RefLED, hasil: RefLED, pemilik: Record<string, PemilikRef>, akun: PemilikRef): Record<string, PemilikRef> {
  const S = petakan(sekarang), baru: Record<string, PemilikRef> = {};
  for (const k of petakan(hasil).keys()) {
    if (!S.has(k)) baru[k] = akun;
    else if (Object.hasOwn(pemilik, k)) baru[k] = pemilik[k];
  }
  return baru;
}

export function bacaPemilik(x: unknown): Record<string, PemilikRef> {
  const hasil: Record<string, PemilikRef> = {};
  if (!x || typeof x !== 'object' || Array.isArray(x)) return hasil;
  for (const [k, v] of Object.entries(x as Record<string, { id?: unknown; nama?: unknown } | null>)) {
    if (v && typeof v.id === 'string') hasil[k] = { id: v.id, nama: typeof v.nama === 'string' ? v.nama : '' };
  }
  return hasil;
}

export function masalahRef(r: RefLED): string | null {
  const ke: Record<JenisRef, number> = { brand: 0, modul: 0, kartu: 0, vp: 0 };
  for (const b of butirDari(r)) {
    const l = `${LABEL_JENIS[b.jenis]} baris ${++ke[b.jenis]}`;
    if (b.jenis === 'modul') {
      const m = b.isi, sebut = `${l} (${[brandModul(m), m.kode, m.model].filter(Boolean).join(' ')})`;
      if (!m.kode.trim()) return `${sebut}: kolom Pitch masih kosong.`;
      if (!(m.pitch >= 0.1 && m.pitch <= 100)) return `${sebut}: pitch harus 0,1 - 100 mm.`;
      if (!(m.w >= 1 && m.w <= 5000 && m.h >= 1 && m.h <= 5000)) return `${sebut}: lebar & tinggi harus 1 - 5.000 mm.`;
      if (!(m.pxW >= 1 && m.pxW <= 20000 && m.pxH >= 1 && m.pxH <= 20000)) return `${sebut}: pixel harus 1 - 20.000.`;
    } else if (!b.isi.nama.trim()) return `${l}: namanya masih kosong.`;
    else if (b.jenis !== 'brand') {
      if (!(b.isi.maksPx >= 1 && b.isi.maksPx <= 1e9)) return `${l} (${b.isi.nama}): maks pixel harus lebih dari 0.`;
      if (!(b.isi.port >= 0 && b.isi.port <= 200)) return `${l} (${b.isi.nama}): port LAN harus 0 - 200.`;
    }
  }
  const k = cariKembar(r)[0];
  return k ? `${LABEL_JENIS[k.jenis]} "${k.nama}" kembar di baris ${k.baris.map(i => i + 1).join(', ')}.` : null;
}

export const namaUnik = (awal: string, ada: string[]): string => {
  const punya = new Set(ada.map(x => x.trim().toLowerCase()));
  if (!punya.has(awal.toLowerCase())) return awal;
  let i = 2;
  while (punya.has(`${awal} ${i}`.toLowerCase())) i++;
  return `${awal} ${i}`;
};
