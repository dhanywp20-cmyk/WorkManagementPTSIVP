'use client';

import { kotakDari, type Panduan } from '@/lib/sld/pilih';
import type { Perangkat } from '@/lib/sld/tipe';
import { BIRU, type Seret } from './KanvasBantu';
import { PratinjauGarisBebas } from './LapisGarisBebas';

interface PratinjauSeretProps {
  panduan: Panduan[];
  seret: Seret | null;
  asal: Perangkat | undefined;
}

export function PratinjauSeret({ panduan, seret, asal }: PratinjauSeretProps) {
  return (
    <>
      {panduan.map((g, i) => <line key={i} x1={g.x1} y1={g.y1} x2={g.x2} y2={g.y2} stroke="#db2777" strokeWidth={0.3} strokeDasharray="1 0.7" pointerEvents="none" />)}
      {seret?.mode === 'kotak' && (() => {
        const m = kotakDari(seret.dari, seret.ke);
        return <rect x={m.x} y={m.y} width={m.w} height={m.h} fill={BIRU} fillOpacity={0.06} stroke={BIRU} strokeWidth={0.3} strokeDasharray="1 0.6" pointerEvents="none" />;
      })()}
      {asal && seret?.mode === 'sambung' && (
        <line x1={asal.x + asal.w / 2} y1={asal.y + asal.h / 2} x2={seret.titik.x} y2={seret.titik.y} stroke={BIRU} strokeWidth={0.5} strokeDasharray="1.5 1" pointerEvents="none" />
      )}
      {seret?.mode === 'zonaBaru' && (() => {
        const m = kotakDari(seret.dari, seret.ke);
        return <rect x={m.x} y={m.y} width={m.w} height={m.h} rx={1.2} fill="none" stroke="#57606a" strokeWidth={0.45} strokeDasharray="2.2 1.4" pointerEvents="none" />;
      })()}
      {seret?.mode === 'garisBaru' && <PratinjauGarisBebas dari={seret.dari} ke={seret.ke} />}
    </>
  );
}
