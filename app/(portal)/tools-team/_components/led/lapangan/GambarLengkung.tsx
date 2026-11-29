'use client';

const RAD = Math.PI / 180;

export function GambarLengkung({ kolom, lebarUnitM, sudut, arah }: { kolom: number; lebarUnitM: number; sudut: number; arah: 'cekung' | 'cembung' }) {
  const N = Math.max(1, Math.min(400, Math.round(kolom)));
  const titik: { x: number; y: number }[] = [{ x: 0, y: 0 }];
  let arahGaris = -((N - 1) * sudut) / 2;
  const tanda = arah === 'cekung' ? 1 : -1;
  for (let i = 0; i < N; i++) {
    const t = titik[i], g = arahGaris * RAD;
    titik.push({ x: t.x + lebarUnitM * Math.cos(g), y: t.y + tanda * lebarUnitM * Math.sin(g) });
    arahGaris += sudut;
  }
  const xs = titik.map(t => t.x), ys = titik.map(t => t.y);
  const minX = Math.min(...xs), maxX = Math.max(...xs), minY = Math.min(...ys), maxY = Math.max(...ys);
  const lebar = Math.max(maxX - minX, 0.01), tinggi = Math.max(maxY - minY, 0.01);
  const W = 400, H = 150, pad = 16, s = Math.min((W - pad * 2) / lebar, (H - pad * 2 - 18) / Math.max(tinggi, lebar * 0.02));
  const px = (t: { x: number; y: number }) => `${((t.x - minX) * s + (W - lebar * s) / 2).toFixed(1)},${((t.y - minY) * s + pad).toFixed(1)}`;
  const tengahX = W / 2, bawahY = pad + tinggi * s;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="mt-3 w-full h-auto rounded-lg border border-slate-200 bg-slate-50" role="img" aria-label="Tampak atas LED lengkung">
      <polyline points={titik.map(px).join(' ')} fill="none" stroke="#1d4ed8" strokeWidth={4} strokeLinejoin="round" />
      {N <= 80 && titik.map((t, i) => { const [x, y] = px(t).split(','); return <circle key={i} cx={x} cy={y} r={1.8} fill="#0f172a" />; })}
      <text x={tengahX} y={H - 6} textAnchor="middle" fontSize={10.5} fill="#64748b">
        Tampak atas · {arah === 'cekung' ? 'penonton di bawah (sisi cekung)' : 'penonton di bawah (sisi cembung)'}
      </text>
      <circle cx={tengahX} cy={Math.min(H - 22, bawahY + 14)} r={4} fill="#94a3b8" />
    </svg>
  );
}
