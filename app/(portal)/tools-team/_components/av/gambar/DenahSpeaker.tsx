'use client';
import { HURUF_GAMBAR } from '@/lib/dokumen/muat-gambar';
import { f } from '../../bersama/Ui';

const HURUF = HURUF_GAMBAR;
const W = 720, H = 300, M = 34;

export function DenahSpeaker({ panjangM, lebarM, kolom, baris, diameterM }: { panjangM: number; lebarM: number; kolom: number; baris: number; diameterM: number }) {
  const p = Math.max(0.5, panjangM), l = Math.max(0.5, lebarM);
  const s = Math.min((W - M * 2) / p, (H - M * 2) / l);
  const w = p * s, h = l * s, x0 = (W - w) / 2, y0 = (H - h) / 2;
  const jx = p / kolom, jy = l / baris, r = (diameterM / 2) * s;
  const titik = kolom * baris <= 400
    ? Array.from({ length: kolom * baris }, (_, i) => ({ x: x0 + ((i % kolom) + 0.5) * jx * s, y: y0 + (Math.floor(i / kolom) + 0.5) * jy * s }))
    : [];
  const id = 'denah-speaker';
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="mt-3 block h-auto w-full rounded-xl border border-slate-200 bg-slate-50" role="img" aria-label={`Denah ${kolom * baris} speaker plafon`} data-gambar-av="denah-speaker" fontFamily={HURUF}>
      <defs><clipPath id={id}><rect x={x0} y={y0} width={w} height={h} /></clipPath></defs>
      <text x={12} y={18} fontSize={10.5} fontWeight={700} fill="#64748b" letterSpacing={0.6}>DENAH PLAFON</text>
      <rect x={x0} y={y0} width={w} height={h} fill="#ffffff" stroke="#334155" strokeWidth={2} />
      <g clipPath={`url(#${id})`}>
        {titik.map((t, i) => <circle key={`c${i}`} cx={t.x} cy={t.y} r={r} fill="#2563eb" fillOpacity={0.08} stroke="#2563eb" strokeOpacity={0.35} strokeDasharray="4 3" />)}
      </g>
      {titik.map((t, i) => (
        <g key={i}>
          <circle cx={t.x} cy={t.y} r={7} fill="#1e3a8a" />
          <circle cx={t.x} cy={t.y} r={3} fill="#93c5fd" />
        </g>
      ))}
      {titik.length > 1 && kolom > 1 && (
        <g>
          <line x1={titik[0].x} x2={titik[1].x} y1={y0 + h + 14} y2={y0 + h + 14} stroke="#64748b" />
          <text x={(titik[0].x + titik[1].x) / 2} y={y0 + h + 27} textAnchor="middle" fontSize={10.5} fill="#334155">{f(jx, 2)} m</text>
        </g>
      )}
      <text x={x0 + w / 2} y={y0 - 10} textAnchor="middle" fontSize={11} fill="#334155">Panjang {f(p, 1)} m</text>
      <text transform={`translate(${x0 - 12} ${y0 + h / 2}) rotate(-90)`} textAnchor="middle" fontSize={11} fill="#334155">Lebar {f(l, 1)} m</text>
      <text x={W - 12} y={18} textAnchor="end" fontSize={10.5} fill="#64748b">{kolom} × {baris} speaker · lingkaran = cakupan ⌀ {f(diameterM, 2)} m</text>
    </svg>
  );
}
