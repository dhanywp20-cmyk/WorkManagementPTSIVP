'use client';

import React from 'react';
import type { ButirAngka } from '@/lib/kpi/ringkasan-atas';
import { Angka } from './Grafik';

export function PitaAngka({ butir, openMenu }: { butir: ButirAngka[]; openMenu: (key: string) => void }) {
  if (!butir.length) return null;
  return (
    <div className="bd-pita bb-naik" role="group" aria-label="Angka utama" style={{ ['--n' as string]: butir.length, ['--d' as string]: 1 } as React.CSSProperties}>
      {butir.map(b => (
        <button key={b.kunci} type="button" className="bd-butir" data-menu={b.kunci} onClick={() => openMenu(b.menu)} title={`Buka ${b.label}`}>
          <strong><Angka nilai={b.nilai} /></strong>
          <span>
            <b>{b.label}</b>
            <small data-perhatian={b.perhatian || undefined}>{b.ket}</small>
          </span>
        </button>
      ))}
    </div>
  );
}
