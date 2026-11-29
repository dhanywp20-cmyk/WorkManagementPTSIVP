import { esc, type Seksi } from '@/lib/lembar-cetak';
import type { RuangLED } from '../ruang';
import { type LayarPanggung, susunPanggung, teksUkur } from './geometri';
import { svgPanggung } from './svgPanggung';

interface HasilPanggung {
  lebarM: number; tinggiM: number; resX: number; resY: number; totalPx: number; rasio: string; rasioTerdekat: string;
  luasM2: number; diagonalInci: number; jarakIdealM: number; jarakMinM: number; jumlahCab: number;
}

const angka = (v: number, d = 2) => v.toLocaleString('id-ID', { maximumFractionDigits: d });

function statistik(label: string, nilai: string, ket: string) {
  return `<div style="padding:8px 12px;border-left:1px solid #e2e8f0"><div style="font-size:9.5px;font-weight:700;letter-spacing:.06em;text-transform:uppercase;color:#64748b">${esc(label)}</div>`
    + `<div style="font-size:15px;font-weight:800;color:#0f172a;margin-top:2px">${esc(nilai)}</div><div style="font-size:10.5px;color:#64748b">${esc(ket)}</div></div>`;
}

export function seksiPanggung(a: {
  layar: LayarPanggung[]; ruang: RuangLED; h: HasilPanggung; kolom: number; baris: number; namaUnit: string; ukuranUnit: string; multi: boolean;
}): Seksi {
  const { h, kolom, baris } = a;
  const p = susunPanggung(a.layar, a.ruang), k = p.kotak[0];
  const langkah = [
    { x: k.x + k.w / 2, y: p.garisAtas, nilai: teksUkur(h.lebarM, 'm'), sub: `${kolom} kolom` },
    { x: p.kananDinding + 46, y: k.y + k.h / 2, nilai: teksUkur(h.tinggiM, 'm'), sub: `${baris} baris` },
  ];
  const gambar = svgPanggung(p, { penggaris: true, satuan: 'm', konten: 'contoh', orang: true }, `${angka(h.diagonalInci, 0)} inci`, a.multi, langkah);
  const kepala = `<div style="display:flex;justify-content:flex-end;padding:10px 14px 0"><div style="text-align:right">`
    + `<div style="font-size:10px;font-weight:700;letter-spacing:.06em;text-transform:uppercase;color:#64748b">${a.multi ? `${p.kotak.length} screen · 1 video processor` : 'Susunan'}</div>`
    + `<div style="font-size:20px;font-weight:800;color:#0f172a;line-height:1.15">${kolom} × ${baris}</div>`
    + `<div style="font-size:11px;color:#475569">${h.jumlahCab} ${esc(a.namaUnit)} · ${esc(a.ukuranUnit)}</div></div></div>`;
  const stat = [
    statistik('Resolusi', `${h.resX} × ${h.resY}`, `${angka(h.totalPx / 1e6)} MP`),
    statistik('Rasio', h.rasioTerdekat, `tepat ${h.rasio}`),
    statistik('Ukuran layar', `${teksUkur(h.lebarM, 'm')} × ${teksUkur(h.tinggiM, 'm')}`, `${angka(h.luasM2)} m² · ${angka(h.diagonalInci, 0)} inci`),
    statistik('Jarak pandang', `±${teksUkur(h.jarakIdealM, 'm')}`, `minimum ${teksUkur(h.jarakMinM, 'm')}`),
  ];
  return {
    judul: 'Visual layar (Calculator LED)', jenis: 'html',
    html: `<div style="border:1px solid #e2e8f0;border-radius:12px;overflow:hidden;background:#fff;break-inside:avoid;page-break-inside:avoid">${kepala}${gambar}`
      + `<div style="display:grid;grid-template-columns:repeat(4,1fr);border-top:1px solid #e2e8f0;background:#f8fafc;margin-left:-1px">${stat.join('')}</div></div>`,
  };
}
