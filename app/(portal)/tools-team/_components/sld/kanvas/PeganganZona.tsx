'use client';

import type { Dispatch, SetStateAction } from 'react';
import type { ZonaSLD } from '@/lib/sld/tipe';
import { BIRU, type Seret } from './KanvasBantu';

interface PeganganZonaProps {
  zDipilih: ZonaSLD;
  tangkap: (e: React.PointerEvent) => void;
  setSeret: Dispatch<SetStateAction<Seret | null>>;
}

export function PeganganZona({ zDipilih, tangkap, setSeret }: PeganganZonaProps) {
  return (
    <g>
      <rect x={zDipilih.x - 0.6} y={zDipilih.y - 0.6} width={zDipilih.w + 1.2} height={zDipilih.h + 1.2} fill="none" stroke={BIRU} strokeWidth={0.35} strokeDasharray="1.2 0.8" pointerEvents="none" />
      <rect x={zDipilih.x + zDipilih.w - 1.4} y={zDipilih.y + zDipilih.h - 1.4} width={2.8} height={2.8} fill="#fff" stroke={BIRU} strokeWidth={0.4}
        style={{ cursor: 'nwse-resize', touchAction: 'none' }} aria-label="Ubah ukuran area"
        onPointerDown={e => { e.stopPropagation(); tangkap(e); setSeret({ mode: 'ukurZona', id: zDipilih.id, x0: zDipilih.x, y0: zDipilih.y }); }} />
    </g>
  );
}
