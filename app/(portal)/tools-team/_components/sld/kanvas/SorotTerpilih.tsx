'use client';

import { kotakTeks } from '@/lib/sld/gambar/teks-bebas';
import { kotakGB } from '@/lib/sld/gambar/garis-bebas';
import type { Perangkat, DokSLD } from '@/lib/sld/tipe';
import { BIRU } from './KanvasBantu';
import type { KeadaanSLD } from '../useKeadaanSLD';

interface SorotTerpilihProps {
  a: KeadaanSLD;
  dok: DokSLD;
  area: (p: Perangkat) => { x: number; y: number; w: number; h: number; };
}

export function SorotTerpilih({ a, dok, area }: SorotTerpilihProps) {
  return (
    <>
      {a.terpilih.length > 1 && a.terpilih.map(id => {
        const p = dok.perangkat.find(x => x.id === id), t = dok.teks.find(x => x.id === id), z = dok.zona?.find(x => x.id === id), l = dok.garisBebas?.find(x => x.id === id);
        const b = p ? area(p) : t ? kotakTeks(t) : z ?? (l ? kotakGB(l) : undefined);
        return b ? <rect key={id} x={b.x - 0.8} y={b.y - 0.8} width={b.w + 1.6} height={b.h + 1.6} fill="none" stroke={BIRU} strokeWidth={0.35} strokeDasharray="1.2 0.8" pointerEvents="none" /> : null;
      })}
    </>
  );
}
