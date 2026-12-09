'use client';
import { useState } from 'react';

export type KunciBagian = 'ruang' | 'foto' | 'closeup' | 'gambar2D' | 'perangkat' | 'proyektor' | 'kecerahan' | 'blending' | 'disinari' | 'pandang' | 'lampu' | 'audio' | 'kabel' | 'rak' | 'gerak';
export type IsiBagian = Record<KunciBagian, boolean>;
export const BAGIAN_CETAK: [KunciBagian, string, string][] = [
  ['ruang', 'Ukuran ruangan', 'Panjang × lebar × tinggi plafon & garis ukur manual'],
  ['foto', 'Foto 3D (4 sudut)', 'Perspektif, denah, tampak depan & samping'],
  ['closeup', 'Close-up dinding (per proyektor)', 'Foto 3D dekat tiap dinding / layar yang ditembak, dengan jumlah & tipe proyektornya'],
  ['gambar2D', 'Gambar 2D', 'Denah & tampak samping tiap dinding yang ditembak proyektor, dengan garis ukur'],
  ['perangkat', 'Daftar perangkat', 'Tipe / model, lensa & jumlah unit'],
  ['proyektor', 'Proyektor & jarak lempar', 'Pemasangan, jarak lempar, ukuran gambar & throw ratio'],
  ['kecerahan', 'Kecerahan & kontras', 'Lux di gambar, luminance & kontras terhadap cahaya ruang'],
  ['blending', 'Area blending per tepi', 'Persen, piksel & lebar blending tiap tepi gambar'],
  ['disinari', 'Objek yang disinari', 'Benda / layar mapping yang terkena sinar & cakupannya'],
  ['pandang', 'Analisis jarak pandang', 'Aturan 4-6-8: penonton terjauh vs tinggi gambar'],
  ['lampu', 'Pencahayaan ruang', 'Lampu, dimmer & rata-rata lux di meja'],
  ['audio', 'Audio · speaker', 'Tipe, pemasangan, sebaran & jangkauan speaker'],
  ['kabel', 'Kabel (legend & jadwal)', 'Dari, ke, jenis kabel, panjang & jalur'],
  ['rak', 'Rack elevation', 'Isi rack per U'],
  ['gerak', 'Cek ruang gerak', 'Catatan benda yang terlalu rapat / menghalangi'],
];
export const BAGIAN_RINGKAS: IsiBagian = {
  ruang: true, foto: true, closeup: true, gambar2D: true, perangkat: true, proyektor: false, kecerahan: false, blending: false, disinari: false, pandang: false, lampu: false, audio: false, kabel: false, rak: false, gerak: false,
};
export const BAGIAN_LENGKAP = Object.fromEntries(BAGIAN_CETAK.map(([k]) => [k, true])) as IsiBagian;

function bacaRekam<T extends Record<string, boolean>>(kunci: string, awal: T): T {
  try {
    const x = JSON.parse(localStorage.getItem(kunci) ?? '{}') as Record<string, unknown>;
    return Object.fromEntries(Object.keys(awal).map(k => [k, typeof x[k] === 'boolean' ? x[k] : awal[k]])) as T;
  } catch { return awal; }
}

export function useRekamTersimpan<T extends Record<string, boolean>>(kunci: string, awal: T) {
  const [nilai, setMentah] = useState<T>(() => bacaRekam(kunci, awal));
  const atur = (x: Partial<T>) => setMentah(v => {
    const n = { ...v, ...x };
    try { localStorage.setItem(kunci, JSON.stringify(n)); } catch {  }
    return n;
  });
  return [nilai, atur] as const;
}

export const samaIsi = (a: Record<string, boolean>, b: Record<string, boolean>) => Object.keys(b).every(k => a[k] === b[k]);
