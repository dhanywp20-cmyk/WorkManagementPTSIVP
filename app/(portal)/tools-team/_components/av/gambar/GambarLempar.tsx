'use client';
import { HURUF_GAMBAR } from '@/lib/dokumen/muat-gambar';
import { f } from '../../bersama/Ui';

const HURUF = HURUF_GAMBAR;
const W = 720, H = 230, KIRI = 62, KANAN = 30, ATAS = 28, BAWAH = 44;

export function GambarLempar({ tinggiM, bawahM, dekatM, jauhM, lensaRendahM, lensaTinggiM, plafon }: {
  tinggiM: number; bawahM: number; dekatM: number; jauhM: number; lensaRendahM: number; lensaTinggiM: number; plafon: boolean;
}) {
  const atasGambar = bawahM + tinggiM;
  const tinggiMaks = Math.max(atasGambar, lensaTinggiM, 2.4) + 0.3;
  const jauh = Math.max(jauhM, dekatM, 1) * 1.12;
  const s = Math.min((W - KIRI - KANAN) / jauh, (H - ATAS - BAWAH) / tinggiMaks);
  const X = (m: number) => KIRI + m * s, Y = (m: number) => H - BAWAH - m * s;
  const lensaY = (lensaRendahM + lensaTinggiM) / 2;
  const xDekat = X(dekatM), xJauh = X(jauhM), yL = Y(lensaY);
  const proyektor = (x: number, samar = false) => (
    <g opacity={samar ? 0.45 : 1}>
      {plafon && <line x1={x + 14} x2={x + 14} y1={Y(tinggiMaks - 0.05)} y2={yL - 8} stroke="#64748b" strokeWidth={2} />}
      <rect x={x} y={yL - 8} width={30} height={16} rx={3} fill="#334155" />
      <rect x={x - 4} y={yL - 4} width={5} height={8} rx={1} fill="#0f172a" />
    </g>
  );
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="mt-3 block h-auto w-full rounded-xl border border-slate-200 bg-slate-50" role="img" aria-label="Tampak samping jarak lempar proyektor" data-gambar-av="lempar" fontFamily={HURUF}>
      <text x={12} y={18} fontSize={10.5} fontWeight={700} fill="#64748b" letterSpacing={0.6}>TAMPAK SAMPING</text>
      {plafon && <line x1={KIRI - 10} x2={W - KANAN} y1={Y(tinggiMaks - 0.05)} y2={Y(tinggiMaks - 0.05)} stroke="#cbd5e1" strokeWidth={1.5} strokeDasharray="6 4" />}
      <line x1={KIRI - 10} x2={W - KANAN} y1={Y(0)} y2={Y(0)} stroke="#94a3b8" strokeWidth={1.5} />
      <rect x={KIRI - 10} y={ATAS - 6} width={8} height={Y(0) - ATAS + 6} fill="#e2e8f0" />
      <rect x={KIRI - 3} y={Y(atasGambar)} width={5} height={tinggiM * s} fill="#ffffff" stroke="#1e293b" strokeWidth={1.5} />
      <polygon points={`${KIRI + 2},${Y(atasGambar)} ${xDekat - 3},${yL} ${KIRI + 2},${Y(bawahM)}`} fill="#facc15" fillOpacity={0.22} stroke="#eab308" strokeOpacity={0.6} />
      {jauhM - dekatM > 0.05 && proyektor(xJauh, true)}
      {proyektor(xDekat)}
      {jauhM - dekatM > 0.05 && <rect x={xDekat} y={Y(0) + 6} width={xJauh - xDekat} height={6} rx={3} fill="#2563eb" fillOpacity={0.35} />}
      <g stroke="#64748b" strokeWidth={1}>
        <line x1={KIRI} x2={xDekat} y1={Y(0) + 26} y2={Y(0) + 26} />
        <line x1={KIRI} x2={KIRI} y1={Y(0) + 21} y2={Y(0) + 31} />
        <line x1={xDekat} x2={xDekat} y1={Y(0) + 21} y2={Y(0) + 31} />
      </g>
      <text x={(KIRI + xDekat) / 2} y={Y(0) + 40} textAnchor="middle" fontSize={11} fill="#334155">Jarak lempar {jauhM - dekatM > 0.05 ? `${f(dekatM, 2)} – ${f(jauhM, 2)}` : f(dekatM, 2)} m</text>
      <text transform={`translate(${KIRI - 18} ${(Y(atasGambar) + Y(bawahM)) / 2}) rotate(-90)`} textAnchor="middle" fontSize={10.5} fill="#334155">Gambar {f(tinggiM, 2)} m</text>
      <text x={xDekat + 36} y={yL + 4} fontSize={10.5} fill="#334155">Lensa {lensaTinggiM - lensaRendahM > 0.01 ? `${f(lensaRendahM, 2)}–${f(lensaTinggiM, 2)}` : f(lensaRendahM, 2)} m</text>
    </svg>
  );
}
