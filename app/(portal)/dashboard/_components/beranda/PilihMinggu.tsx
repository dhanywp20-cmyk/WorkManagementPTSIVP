'use client';

import React from 'react';
import { BATAS_GESER_MINGGU, labelMinggu } from '@/lib/kpi/kinerja-tim';

const fmtTgl = (s: string) => new Date(`${s}T00:00:00`).toLocaleDateString('id-ID', { day: 'numeric', month: 'short' });

export function PilihMinggu({ geser, mulai, akhir, onGeser }: { geser: number; mulai: string; akhir: string; onGeser: (g: number) => void }) {
  const kata = labelMinggu(geser);
  return (
    <div className="bb-pilih-minggu" role="group" aria-label="Pilih minggu">
      <button type="button" onClick={() => onGeser(geser - 1)} disabled={geser <= -BATAS_GESER_MINGGU} aria-label="Minggu sebelumnya" title="Minggu sebelumnya">‹</button>
      <button type="button" className="bb-pilih-minggu-label" onClick={() => onGeser(0)} disabled={geser === 0}
        title={geser === 0 ? 'Minggu ini' : 'Kembali ke minggu ini'} aria-live="polite">
        <b>{kata.charAt(0).toUpperCase() + kata.slice(1)}</b> {fmtTgl(mulai)}–{fmtTgl(akhir)}
      </button>
      <button type="button" onClick={() => onGeser(geser + 1)} disabled={geser >= BATAS_GESER_MINGGU} aria-label="Minggu berikutnya" title="Minggu berikutnya">›</button>
    </div>
  );
}
