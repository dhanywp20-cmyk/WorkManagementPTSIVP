'use client';
import { HURUF_GAMBAR } from '@/lib/dokumen/muat-gambar';
import { f } from '../../bersama/Ui';

const W = 720, H = 200, KIRI = 54, KANAN = 22, ATAS = 24, BAWAH = 46;
const HURUF = HURUF_GAMBAR;
const ZONA = [
  { k: 4, l: 'Detail 4H', warna: '#16a34a' },
  { k: 6, l: 'Analitis 6H', warna: '#2563eb' },
  { k: 8, l: 'Umum 8H', warna: '#9333ea' },
];

export function GambarPandang({ tinggiM, jarakM, bawahM = 0.9, mataM = 1.2 }: { tinggiM: number; jarakM?: number; bawahM?: number; mataM?: number }) {
  const t = Math.max(0.1, tinggiM), jauh = Math.max(8 * t, jarakM ?? 0) * 1.08;
  const atasLayar = bawahM + t, tinggiMaks = Math.max(atasLayar + 0.3, 2.4);
  const s = Math.min((W - KIRI - KANAN) / jauh, (H - ATAS - BAWAH) / tinggiMaks);
  const X = (m: number) => KIRI + m * s, Y = (m: number) => H - BAWAH - m * s;
  const lantai = Y(0), xPenonton = jarakM !== undefined ? X(jarakM) : null;
  const kepala = Math.max(5, 0.11 * s);
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="mt-3 block h-auto w-full rounded-xl border border-slate-200 bg-slate-50" role="img" aria-label="Tampak samping jarak pandang" data-gambar-av="pandang" fontFamily={HURUF}>
      <text x={12} y={16} fontSize={10.5} fontWeight={700} fill="#64748b" letterSpacing={0.6}>TAMPAK SAMPING</text>
      {ZONA.map((z, i) => {
        const x0 = X(i ? ZONA[i - 1].k * t : 0), x1 = X(z.k * t);
        return (
          <g key={z.k}>
            <rect x={x0} y={lantai} width={Math.max(0, x1 - x0)} height={7} fill={z.warna} opacity={0.18 + i * 0.08} />
            <line x1={x1} x2={x1} y1={lantai - 4} y2={lantai + 11} stroke={z.warna} strokeWidth={1.2} />
            <text x={x1 - 3} y={lantai + 22} textAnchor="end" fontSize={10.5} fontWeight={600} fill={z.warna}>{z.l}</text>
            <text x={x1 - 3} y={lantai + 34} textAnchor="end" fontSize={10} fill="#64748b">{f(z.k * t, 1)} m</text>
          </g>
        );
      })}
      <line x1={KIRI - 14} x2={W - KANAN} y1={lantai} y2={lantai} stroke="#94a3b8" strokeWidth={1.5} />
      <rect x={KIRI - 10} y={ATAS} width={10} height={lantai - ATAS} fill="#e2e8f0" />
      <rect x={KIRI - 4} y={Y(atasLayar)} width={7} height={t * s} rx={1.5} fill="#1e293b" />
      <g stroke="#64748b" strokeWidth={1}>
        <line x1={KIRI - 26} x2={KIRI - 26} y1={Y(atasLayar)} y2={Y(bawahM)} />
        <line x1={KIRI - 30} x2={KIRI - 22} y1={Y(atasLayar)} y2={Y(atasLayar)} />
        <line x1={KIRI - 30} x2={KIRI - 22} y1={Y(bawahM)} y2={Y(bawahM)} />
      </g>
      <text transform={`translate(${KIRI - 32} ${(Y(atasLayar) + Y(bawahM)) / 2}) rotate(-90)`} textAnchor="middle" fontSize={10.5} fill="#334155">H {f(t, 2)} m</text>
      {xPenonton !== null && (
        <g>
          <line x1={xPenonton} y1={Y(mataM)} x2={KIRI + 3} y2={Y(atasLayar)} stroke="#94a3b8" strokeDasharray="4 3" />
          <line x1={xPenonton} y1={Y(mataM)} x2={KIRI + 3} y2={Y(bawahM)} stroke="#94a3b8" strokeDasharray="4 3" />
          <circle cx={xPenonton} cy={Y(mataM) - kepala * 0.2} r={kepala} fill="#a8b3c2" />
          <path d={`M${xPenonton - kepala} ${Y(mataM) + kepala} h${kepala * 2} l${kepala * 0.4} ${Y(0.45) - Y(mataM) - kepala} h${-kepala * 2.8} Z`} fill="#a8b3c2" />
          <text x={xPenonton} y={Y(mataM) - kepala * 1.6 - 6} textAnchor={xPenonton > W - 130 ? 'end' : 'middle'} fontSize={11} fontWeight={700} fill="#0f172a">Penonton terjauh {f(jarakM ?? 0, 1)} m</text>
        </g>
      )}
    </svg>
  );
}
