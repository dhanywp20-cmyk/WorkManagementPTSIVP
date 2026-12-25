'use client';
import { HURUF_GAMBAR } from '@/lib/dokumen/muat-gambar';
import { f } from '../../bersama/Ui';

const RAD = Math.PI / 180;
const W = 560, H = 200, PAD_X = 40, ATAS = 26, BAWAH = 58;
const HURUF = HURUF_GAMBAR;

export function GambarLengkung({ kolom, lebarUnitM, sudut, arah, taliM, kedalamanM }: {
  kolom: number; lebarUnitM: number; sudut: number; arah: 'cekung' | 'cembung'; taliM: number; kedalamanM: number;
}) {
  const N = Math.max(1, Math.min(400, Math.round(kolom)));
  const tanda = arah === 'cekung' ? 1 : -1;
  const titik: { x: number; y: number }[] = [{ x: 0, y: 0 }];
  let g = -((N - 1) * sudut) / 2;
  for (let i = 0; i < N; i++) {
    const t = titik[i];
    titik.push({ x: t.x + lebarUnitM * Math.cos(g * RAD), y: t.y + tanda * lebarUnitM * Math.sin(g * RAD) });
    g += sudut;
  }
  const xs = titik.map(t => t.x), ys = titik.map(t => t.y);
  const minX = Math.min(...xs), maxX = Math.max(...xs), minY = Math.min(...ys), maxY = Math.max(...ys);
  const lebar = Math.max(maxX - minX, 1e-3), tinggi = maxY - minY;
  const s = Math.min((W - PAD_X * 2) / lebar, (H - ATAS - BAWAH) / Math.max(tinggi, 1e-3));
  const ox = (W - lebar * s) / 2, oy = ATAS + (H - ATAS - BAWAH - tinggi * s) / 2;
  const P = (t: { x: number; y: number }) => ({ x: ox + (t.x - minX) * s, y: oy + (t.y - minY) * s });
  const ttk = titik.map(P), a = ttk[0], b = ttk[ttk.length - 1];
  const tengah = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
  const puncak = arah === 'cekung' ? oy : oy + tinggi * s;
  const lengkung = kedalamanM > 0.005 && Math.abs(a.y - puncak) > 4;
  const garisTali = arah === 'cekung' ? Math.max(a.y, b.y) : Math.min(a.y, b.y);
  const yPenonton = H - 16;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="mt-3 block h-auto w-full max-h-56 rounded-xl border border-slate-200 bg-slate-50" role="img" aria-label="Tampak atas LED lengkung" fontFamily={HURUF}>
      <text x={12} y={17} fontSize={10.5} fontWeight={700} fill="#64748b" letterSpacing={0.6}>TAMPAK ATAS</text>
      {lengkung && (
        <g stroke="#94a3b8" strokeWidth={1} strokeDasharray="4 3">
          <line x1={a.x} y1={garisTali} x2={b.x} y2={garisTali} />
          <line x1={tengah.x} y1={garisTali} x2={tengah.x} y2={puncak} />
        </g>
      )}
      <polyline points={ttk.map(t => `${t.x.toFixed(1)},${t.y.toFixed(1)}`).join(' ')} fill="none" stroke="#1d4ed8" strokeWidth={5} strokeLinejoin="round" strokeLinecap="round" />
      {N <= 60 && ttk.map((t, i) => <circle key={i} cx={t.x} cy={t.y} r={2} fill="#ffffff" stroke="#1e3a8a" strokeWidth={1} />)}
      {lengkung && (
        <>
          <text x={tengah.x} y={garisTali + (arah === 'cekung' ? 15 : -7)} textAnchor="middle" fontSize={11} fill="#334155">Lebar tali {f(taliM, 2)} m</text>
          <text x={tengah.x + 6} y={(garisTali + puncak) / 2 + 4} fontSize={11} fill="#334155">Kedalaman {f(kedalamanM, 2)} m</text>
        </>
      )}
      <g fill="#94a3b8">
        <path d={`M${W / 2 - 6} ${yPenonton + 6} L${W / 2} ${yPenonton - 4} L${W / 2 + 6} ${yPenonton + 6} Z`} />
      </g>
      <text x={W / 2 + 12} y={yPenonton + 5} fontSize={11} fill="#64748b">Penonton ({arah})</text>
    </svg>
  );
}
