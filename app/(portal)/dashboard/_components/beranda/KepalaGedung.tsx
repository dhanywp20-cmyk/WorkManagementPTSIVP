'use client';

import React from 'react';
import type { JudulHari } from '@/lib/kpi/ringkasan-atas';

export function KepalaGedung({ judul, children }: { judul: JudulHari; children?: React.ReactNode }) {
  return (
    <section className="bd-kepala bb-naik" aria-label="Ringkasan hari ini">
      <h2 className="bd-judul"><span>{judul.atas}</span> {judul.bawah && <span>{judul.bawah}</span>}</h2>
      {judul.keterangan && <p className="bd-keterangan">{judul.keterangan}</p>}
      {children}
    </section>
  );
}
