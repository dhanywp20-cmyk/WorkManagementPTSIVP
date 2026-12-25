'use client';

import type { Dispatch, SetStateAction } from 'react';
import { ruasTegak, pecahRuas, hapusSudut } from '@/lib/sld/gambar/geometri';
import type { Titik, GeoKabel } from '@/lib/sld/tipe';
import { BIRU, type Seret } from './KanvasBantu';

interface PeganganKabelProps {
  jalurDipilih: Titik[];
  tangkap: (e: React.PointerEvent) => void;
  setSeret: Dispatch<SetStateAction<Seret | null>>;
  kDipilih: GeoKabel;
  simpanJalur: (id: string, baru: Titik[] | null) => void;
  titik: (e: { clientX: number; clientY: number; }) => Titik;
}

export function PeganganKabel({ jalurDipilih, tangkap, setSeret, kDipilih, simpanJalur, titik }: PeganganKabelProps) {
  return (
    <g>
      {jalurDipilih.slice(0, -1).map((p, k) => {
        const q = jalurDipilih[k + 1], tegak = ruasTegak(p, q), panjang = Math.hypot(q.x - p.x, q.y - p.y);
        if (panjang < 0.6 || (!tegak && Math.abs(p.y - q.y) > 0.01)) return null;
        const m = { x: (p.x + q.x) / 2, y: (p.y + q.y) / 2 };
        return (
          <g key={`r${k}`} style={{ cursor: tegak ? 'ew-resize' : 'ns-resize', touchAction: 'none' }} aria-label="Seret untuk menggeser ruas kabel"
            onPointerDown={e => { e.stopPropagation(); tangkap(e); setSeret({ mode: 'ruas', id: kDipilih.id, awal: jalurDipilih, k, tegak }); }}
            onDoubleClick={e => { e.stopPropagation(); simpanJalur(kDipilih.id, pecahRuas(jalurDipilih, k, titik(e))); }}>
            <line x1={p.x} y1={p.y} x2={q.x} y2={q.y} stroke="transparent" strokeWidth={2.6} />
            {panjang >= 5 && <rect x={m.x - (tegak ? 0.9 : 1.6)} y={m.y - (tegak ? 1.6 : 0.9)} width={tegak ? 1.8 : 3.2} height={tegak ? 3.2 : 1.8} rx={0.5}
              fill="#fff" stroke={BIRU} strokeWidth={0.4} />}
          </g>
        );
      })}
      {jalurDipilih.slice(1, -1).map((p, i) => (
        <g key={`s${i}`} style={{ cursor: 'move', touchAction: 'none' }} aria-label="Seret untuk memindah belokan kabel, klik 2x untuk menghapus"
          onPointerDown={e => { e.stopPropagation(); tangkap(e); setSeret({ mode: 'sudut', id: kDipilih.id, awal: jalurDipilih, k: i + 1 }); }}
          onDoubleClick={e => { e.stopPropagation(); simpanJalur(kDipilih.id, hapusSudut(jalurDipilih, i + 1)); }}>
          <circle cx={p.x} cy={p.y} r={2.2} fill="transparent" />
          <circle cx={p.x} cy={p.y} r={1.05} fill={BIRU} stroke="#fff" strokeWidth={0.35} />
        </g>
      ))}
    </g>
  );
}
