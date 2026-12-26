import type { DeretKPI } from './dasbor';

export interface SebaranWaktu { label: string; jumlah: number; warna: string }

export interface WaktuTiket {
  selesai: number;
  median: number | null;
  rata: number | null;
  tepat: number;
  persenTepat: number | null;
  sebaran: SebaranWaktu[];
  tanpaCatatan: number;
  hariIni: number;
}

const RENTANG = [
  { label: 'Maks. 1 hari', sampai: 24, warna: '#10b981' },
  { label: '1–3 hari', sampai: 72, warna: '#2563eb' },
  { label: '3–7 hari', sampai: 168, warna: '#f59e0b' },
  { label: 'Lebih dari 7 hari', sampai: Infinity, warna: '#e11d48' },
];

export function median(nilai: number[]): number | null {
  if (!nilai.length) return null;
  const urut = [...nilai].sort((a, b) => a - b);
  const tengah = Math.floor(urut.length / 2);
  return urut.length % 2 ? urut[tengah] : (urut[tengah - 1] + urut[tengah]) / 2;
}

export function hitungWaktuTiket(deret: DeretKPI | undefined, mulai: string, akhir: string, hariIni: string): WaktuTiket {
  const beres = (deret?.tiket ?? []).filter(t => t.s === 'Solved');
  const dinilai = beres.filter(t => t.jam !== undefined && t.beres !== undefined && t.beres >= mulai && t.beres <= akhir);
  const jam = dinilai.map(t => t.jam as number);
  const tepat = dinilai.filter(t => t.tepat).length;
  return {
    selesai: dinilai.length,
    median: median(jam),
    rata: jam.length ? jam.reduce((a, b) => a + b, 0) / jam.length : null,
    tepat,
    persenTepat: dinilai.length ? (tepat / dinilai.length) * 100 : null,
    sebaran: RENTANG.map(({ label, warna, sampai }, i) => ({
      label, warna, jumlah: jam.filter(j => j <= sampai && j > (RENTANG[i - 1]?.sampai ?? -1)).length,
    })),
    tanpaCatatan: beres.filter(t => t.jam === undefined && t.t >= mulai && t.t <= akhir).length,
    hariIni: beres.filter(t => t.beres === hariIni).length,
  };
}

const angka = (n: number) => n.toLocaleString('id-ID', { maximumFractionDigits: 1 });

export function teksDurasi(jam: number): string {
  if (jam < 1) return `${Math.max(1, Math.round(jam * 60))} menit`;
  return jam < 48 ? `${angka(jam)} jam` : `${angka(jam / 24)} hari`;
}
