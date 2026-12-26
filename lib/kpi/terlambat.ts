import type { DeretKPI } from './dasbor';
import { tiketTerbuka } from '../tiket/tenggat';

export interface PekerjaanTelat { id: string; jenis: 'tiket' | 'jadwal'; proyek: string; pic: string; hari: number }

export interface RingkasTerlambat { tiket: number; jadwal: number; total: number; aktif: number; daftar: PekerjaanTelat[] }

type BarisJadwal = DeretKPI['jadwal'][number];

export interface SatuJadwal { awal: BarisJadwal; baris: BarisJadwal[]; akhir: string; selesai: boolean }

const HARI_MS = 86_400_000;
const selisih = (dari: string, sampai: string) => Math.round((Date.parse(`${sampai}T00:00:00Z`) - Date.parse(`${dari}T00:00:00Z`)) / HARI_MS);

export function kelompokJadwal(deret: DeretKPI | undefined): SatuJadwal[] {
  const grup = new Map<string, BarisJadwal[]>();
  (deret?.jadwal ?? []).forEach((r, i) => {
    if (!r.t || r.s === 'cancelled') return;
    const kunci = r.b ? `b:${r.h ?? ''}|${r.b}` : `r:${i}`;
    const isi = grup.get(kunci);
    if (isi) isi.push(r); else grup.set(kunci, [r]);
  });
  return Array.from(grup.values(), isi => {
    const baris = [...isi].sort((a, b) => a.t.localeCompare(b.t));
    return { awal: baris[0], baris, akhir: baris[baris.length - 1].t, selesai: baris.every(r => r.s === 'done') };
  });
}

export const jadwalTerlambat = (j: SatuJadwal, hariIni: string) => !j.selesai && j.akhir < hariIni;

export const tiketTerlambat = (t: DeretKPI['tiket'][number]) => tiketTerbuka(t.s) && (t.telat !== undefined || t.s === 'Overdue');

export function pekerjaanTerlambat(deret: DeretKPI | undefined, hariIni: string): RingkasTerlambat {
  const terbuka = (deret?.tiket ?? []).filter(t => tiketTerbuka(t.s));
  const tiket = terbuka.filter(tiketTerlambat)
    .map((t): PekerjaanTelat => ({ id: t.id ?? '', jenis: 'tiket', proyek: t.proyek ?? 'Tiket', pic: t.h ?? '', hari: t.telat ?? 0 }));
  const berjalan = kelompokJadwal(deret).filter(j => !j.selesai);
  const jadwal = berjalan.filter(j => jadwalTerlambat(j, hariIni))
    .map((j): PekerjaanTelat => ({ id: j.awal.id ?? '', jenis: 'jadwal', proyek: j.awal.proyek ?? 'Jadwal', pic: j.awal.pic ?? '', hari: selisih(j.akhir, hariIni) }));
  return {
    tiket: tiket.length, jadwal: jadwal.length, total: tiket.length + jadwal.length, aktif: terbuka.length + berjalan.length,
    daftar: [...tiket, ...jadwal].sort((a, b) => b.hari - a.hari || a.proyek.localeCompare(b.proyek, 'id')),
  };
}
