'use client';

import type { Dispatch, SetStateAction } from 'react';
import { kotakTampak } from '@/lib/sld/gambar/geometri';
import { jalurBulat } from '@/lib/sld/gambar/lembar-1';
import type { Perangkat, Titik } from '@/lib/sld/tipe';
import { HIJAU, BIRU } from './KanvasBantu';

interface LapisGambarKabelProps {
  asalGambar: Perangkat | undefined;
  keTujuan: Perangkat | undefined;
  gambar: { dari: string | null; titik: Titik[]; };
  kursor: Titik | null;
  perangkatDi: (t: Titik) => Perangkat | undefined;
  pratinjau: Titik[] | null;
  H: { w: number; h: number; label: string; };
  klikGambar: (e: React.PointerEvent) => void;
  setKursor: Dispatch<SetStateAction<Titik | null>>;
  titik: (e: { clientX: number; clientY: number; }) => Titik;
}

export function LapisGambarKabel({
  asalGambar, keTujuan, gambar, kursor, perangkatDi, pratinjau, H, klikGambar, setKursor, titik,
}: LapisGambarKabelProps) {
  return (
    <g>
      {asalGambar && (() => { const k = kotakTampak(asalGambar); return <rect x={k.x - 1} y={k.y - 1} width={k.w + 2} height={k.h + 2} fill="none" stroke={HIJAU} strokeWidth={0.5} pointerEvents="none" />; })()}
      {keTujuan && (() => { const k = kotakTampak(keTujuan); return <rect x={k.x - 1} y={k.y - 1} width={k.w + 2} height={k.h + 2} fill={BIRU} fillOpacity={0.06} stroke={BIRU} strokeWidth={0.5} pointerEvents="none" />; })()}
      {!gambar.dari && kursor && (() => {
        const p = perangkatDi(kursor);
        if (!p) return null;
        const k = kotakTampak(p);
        return <rect x={k.x - 1} y={k.y - 1} width={k.w + 2} height={k.h + 2} fill={HIJAU} fillOpacity={0.06} stroke={HIJAU} strokeWidth={0.4}
          strokeDasharray="1.2 0.8" pointerEvents="none" />;
      })()}
      {pratinjau && <path d={jalurBulat(pratinjau)} fill="none" stroke={BIRU} strokeWidth={0.55} strokeDasharray="1.5 1" pointerEvents="none" />}
      {gambar.titik.map((t, i) => <circle key={i} cx={t.x} cy={t.y} r={0.9} fill={BIRU} stroke="#fff" strokeWidth={0.3} pointerEvents="none" />)}
      <rect width={H.w} height={H.h} fill="transparent" style={{ cursor: 'crosshair', touchAction: 'none' }}
        onPointerDown={klikGambar} onPointerMove={e => setKursor(titik(e))} onPointerLeave={() => setKursor(null)} onContextMenu={e => e.preventDefault()} />
    </g>
  );
}
