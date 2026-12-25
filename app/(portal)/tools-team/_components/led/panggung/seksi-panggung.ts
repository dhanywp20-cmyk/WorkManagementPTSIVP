import type { SeksiGambar } from '@/lib/dokumen/lembar-cetak';
import type { RuangLED } from '../ruang';
import { type LayarPanggung, susunPanggung, teksUkur } from './geometri';
import { svgPanggung } from './svg-panggung';

interface HasilPanggung {
  lebarM: number; tinggiM: number; resX: number; resY: number; totalPx: number; rasio: string; rasioTerdekat: string;
  luasM2: number; diagonalInci: number; jarakIdealM: number; jarakMinM: number; jumlahCab: number;
}

const angka = (v: number, d = 2) => v.toLocaleString('id-ID', { maximumFractionDigits: d });

export function seksiPanggung(a: {
  layar: LayarPanggung[]; ruang: RuangLED; h: HasilPanggung; kolom: number; baris: number; namaUnit: string; ukuranUnit: string; multi: boolean;
}): SeksiGambar {
  const { h, kolom, baris } = a;
  const p = susunPanggung(a.layar, a.ruang), k = p.kotak[0];
  const langkah = [
    { x: k.x + k.w / 2, y: p.garisAtas, nilai: teksUkur(h.lebarM, 'm'), sub: `${kolom} kolom` },
    { x: p.kananDinding + 46, y: k.y + k.h / 2, nilai: teksUkur(h.tinggiM, 'm'), sub: `${baris} baris` },
  ];
  return {
    judul: 'Visual layar (Calculator LED)', jenis: 'gambar',
    svg: [svgPanggung(p, { penggaris: true, satuan: 'm', konten: 'contoh', orang: true }, `${angka(h.diagonalInci, 0)} inci`, a.multi, langkah)],
    sudut: { label: a.multi ? `${p.kotak.length} screen · 1 video processor` : 'Susunan', nilai: `${kolom} × ${baris}`, ket: `${h.jumlahCab} ${a.namaUnit} · ${a.ukuranUnit}` },
    statistik: [
      { label: 'Resolusi', nilai: `${h.resX} × ${h.resY}`, ket: `${angka(h.totalPx / 1e6)} MP` },
      { label: 'Rasio', nilai: h.rasioTerdekat, ket: `tepat ${h.rasio}` },
      { label: 'Ukuran layar', nilai: `${teksUkur(h.lebarM, 'm')} × ${teksUkur(h.tinggiM, 'm')}`, ket: `${angka(h.luasM2)} m² · ${angka(h.diagonalInci, 0)} inci` },
      { label: 'Jarak pandang', nilai: `±${teksUkur(h.jarakIdealM, 'm')}`, ket: `minimum ${teksUkur(h.jarakMinM, 'm')}` },
    ],
  };
}
