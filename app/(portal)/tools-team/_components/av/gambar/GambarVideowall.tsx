'use client';
import { HURUF_GAMBAR } from '@/lib/dokumen/muat-gambar';
import { f } from '../../bersama/Ui';

const HURUF = HURUF_GAMBAR;
const W = 720, H = 300, KIRI = 30, KANAN = 90, ATAS = 44, BAWAH = 22;

function Ukur({ x1, y1, x2, y2, teks, putar }: { x1: number; y1: number; x2: number; y2: number; teks: string; putar?: boolean }) {
  const tegak = Math.abs(x1 - x2) < 0.5, t = 5, cx = (x1 + x2) / 2, cy = (y1 + y2) / 2, w = teks.length * 6.4 + 12;
  return (
    <g>
      <g stroke="#64748b" strokeWidth={1}>
        <line x1={x1} y1={y1} x2={x2} y2={y2} />
        {tegak
          ? <><line x1={x1 - t} x2={x1 + t} y1={y1} y2={y1} /><line x1={x2 - t} x2={x2 + t} y1={y2} y2={y2} /></>
          : <><line x1={x1} x2={x1} y1={y1 - t} y2={y1 + t} /><line x1={x2} x2={x2} y1={y2 - t} y2={y2 + t} /></>}
      </g>
      <g transform={`translate(${cx} ${cy})${putar ? ' rotate(-90)' : ''}`}>
        <rect x={-w / 2} y={-9} width={w} height={18} rx={4} fill="#f8fafc" />
        <text y={4} textAnchor="middle" fontSize={11.5} fill="#334155">{teks}</text>
      </g>
    </g>
  );
}

export function GambarVideowall({ kolom, baris, lebarPanelM, tinggiPanelM, bezelMm, diagonalInci }: {
  kolom: number; baris: number; lebarPanelM: number; tinggiPanelM: number; bezelMm: number; diagonalInci: number;
}) {
  const bz = bezelMm / 1000, lebar = kolom * lebarPanelM + (kolom - 1) * bz, tinggi = baris * tinggiPanelM + (baris - 1) * bz;
  const s = Math.min((W - KIRI - KANAN) / lebar, (H - ATAS - BAWAH) / tinggi);
  const x0 = KIRI + (W - KIRI - KANAN - lebar * s) / 2, y0 = ATAS + (H - ATAS - BAWAH - tinggi * s) / 2;
  const celah = Math.max(1.5, bz * s), pw = lebarPanelM * s, ph = tinggiPanelM * s;
  const gambarPanel = kolom * baris <= 400;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="mt-3 block h-auto w-full rounded-xl border border-slate-200 bg-slate-50" role="img" aria-label={`Tampak depan videowall ${kolom} × ${baris}`} data-gambar-av="videowall" fontFamily={HURUF}>
      <defs>
        <linearGradient id="vw-isi" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#0b1a4a" /><stop offset="0.5" stopColor="#1e40af" /><stop offset="1" stopColor="#0e7490" />
        </linearGradient>
      </defs>
      <text x={12} y={18} fontSize={10.5} fontWeight={700} fill="#64748b" letterSpacing={0.6}>TAMPAK DEPAN</text>
      <rect x={x0 - 3} y={y0 - 3} width={lebar * s + 6} height={tinggi * s + 6} rx={2} fill="#0f172a" />
      <rect x={x0} y={y0} width={lebar * s} height={tinggi * s} fill="url(#vw-isi)" />
      {gambarPanel && Array.from({ length: kolom - 1 }, (_, i) => {
        const x = x0 + (i + 1) * pw + i * bz * s + (bz * s - celah) / 2;
        return <rect key={`v${i}`} x={x} y={y0} width={celah} height={tinggi * s} fill="#020617" />;
      })}
      {gambarPanel && Array.from({ length: baris - 1 }, (_, i) => {
        const y = y0 + (i + 1) * ph + i * bz * s + (bz * s - celah) / 2;
        return <rect key={`h${i}`} x={x0} y={y} width={lebar * s} height={celah} fill="#020617" />;
      })}
      <text x={x0 + pw / 2} y={y0 + ph / 2 + 4} textAnchor="middle" fontSize={Math.min(13, Math.max(8, pw / 9))} fill="#ffffff" fillOpacity={0.75}>{diagonalInci}&quot;</text>
      <Ukur x1={x0} y1={y0 - 18} x2={x0 + lebar * s} y2={y0 - 18} teks={`${f(lebar, 2)} m · ${kolom} kolom`} />
      <Ukur x1={x0 + lebar * s + 22} y1={y0} x2={x0 + lebar * s + 22} y2={y0 + tinggi * s} teks={`${f(tinggi, 2)} m · ${baris} baris`} putar />
      <text x={W - 12} y={H - 8} textAnchor="end" fontSize={10.5} fill="#64748b">Bezel ke bezel {f(bezelMm, 1)} mm</text>
    </svg>
  );
}
