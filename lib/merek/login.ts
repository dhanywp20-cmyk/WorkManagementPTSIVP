import type { CSSProperties } from 'react';
import { type Merek, MEREK_BAWAAN } from './bawaan';
import { KOLOM_LOGIN } from './kolom-login';

export const hexAtau = (nilai: string, bawaan: string) => (/^#[0-9a-f]{6}$/i.test(nilai ?? '') ? nilai : bawaan);

export function angkaAtau(nilai: string, bawaan: string, min = -Infinity, maks = Infinity): number {
  const n = Number.parseFloat(nilai);
  return Number.isFinite(n) ? Math.min(maks, Math.max(min, n)) : Number.parseFloat(bawaan);
}

const alamatGambar = (url: string) => `url("${(url ?? '').replace(/["\\\n]/g, encodeURIComponent)}")`;

export function varLogin(m: Merek): CSSProperties {
  const hasil: Record<string, string> = {};
  for (const k of KOLOM_LOGIN) {
    if (k.jenis === 'warna') hasil[`--${k.kunci}`] = hexAtau(m[k.kunci], k.bawaan);
    else if (k.jenis === 'geser') hasil[`--${k.kunci}`] = String(angkaAtau(m[k.kunci], k.bawaan, k.min, k.maks));
    else if (k.jenis === 'gambar') hasil[`--${k.kunci}`] = alamatGambar(m[k.kunci]);
  }
  return hasil as CSSProperties;
}

const HURUF_LOGIN: Record<string, string> = { sistem: 'lm-huruf-sistem', geist: 'lm-huruf-geist' };

export function kelasLogin(m: Merek): string {
  return [
    HURUF_LOGIN[m.hurufLogin] ?? 'lm-huruf-jakarta',
    m.tataGedungLogin === 'penuh' ? 'lm-gedung-penuh' : 'lm-gedung-potongan',
    m.gayaGedungLogin === 'asli' ? 'lm-gedung-asli' : 'lm-gedung-menyatu',
  ].join(' ');
}

export function daftarTeks(nilai: string, pemisah: string | RegExp = /\r?\n/): string[] {
  return (nilai ?? '').split(pemisah).map(x => x.trim()).filter(x => x && x !== '-');
}

export function daftarModulLogin(m: Merek): [string, string, string][] {
  return daftarTeks(m.modulLogin).map(baris => {
    const [a = '', b = '', c = ''] = baris.split('|').map(x => x.trim());
    return b ? [a, b, c] : ['', a, c];
  });
}

export function salamWaktu(m: Merek, jam = new Date().getHours()): string {
  const s = daftarTeks(m.salamWaktuLogin, '|');
  const i = jam >= 4 && jam < 11 ? 0 : jam < 15 && jam >= 11 ? 1 : jam < 18 && jam >= 15 ? 2 : 3;
  return s[i] ?? s[0] ?? '';
}

export function isiTeks(m: Merek, teks: string, tambahan: Record<string, string> = {}): string {
  if ((teks ?? '').trim() === '-') return '';
  const isi: Record<string, string> = {
    portal: m.namaPortal, platform: m.namaPlatform, perusahaan: m.namaPerusahaan, kredit: m.kredit,
    tahun: String(new Date().getFullYear()), salam: salamWaktu(m), ...tambahan,
  };
  return (teks ?? '')
    .replace(/([,·|]?\s*)\{(\w+)\}/g, (utuh, pemisah: string, kunci: string) => {
      if (!(kunci in isi)) return utuh;
      const nilai = (isi[kunci] ?? '').trim();
      return nilai && nilai !== '-' ? pemisah + nilai : '';
    })
    .replace(/^[\s,·|]+/, '').trim();
}

export interface AnimasiMasuk { jenis: 'huruf' | 'sapaan' | 'mati'; teks: string; milidetik: number }

export function animasiMasuk(m: Merek): AnimasiMasuk {
  const teks = isiTeks(m, m.teksHurufLogin);
  const pilihan = m.animasiMasukLogin;
  const jenis = pilihan === 'mati' ? 'mati' : pilihan === 'sapaan' || !teks ? 'sapaan' : 'huruf';
  const detik = angkaAtau(m.durasiAnimasiLogin, MEREK_BAWAAN.durasiAnimasiLogin, 2, 7);
  return { jenis, teks, milidetik: jenis === 'mati' ? 0 : Math.round(detik * 1000) };
}
