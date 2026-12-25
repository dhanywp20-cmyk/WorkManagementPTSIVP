'use client';

import { GambarSoal } from '@/components/fitur/GambarSoal';
import { HitungMundur } from '@/components/kuis-live/Tema';
import type { KeadaanHost } from '@/lib/kuis/live-server';

interface TahapSiapProps {
  h: KeadaanHost;
  huruf: (teks: string, tangga: [number, number][]) => number;
  kini: number;
}

export function TahapSiap({ h, huruf, kini }: TahapSiapProps) {
  return (
    <div className="m-auto w-full text-center space-y-6">
      <p className="text-[16px] font-black uppercase tracking-[0.25em] text-white/80">Soal {h.indeks + 1} dari {h.total}</p>
      {h.soal && (
        <p className="rounded-3xl bg-white text-slate-900 px-8 py-6 font-black leading-tight shadow-2xl"
          style={{ fontSize: huruf(h.soal.teks, [[70, 44], [130, 36], [220, 30], [9999, 24]]) }}>{h.soal.teks}</p>
      )}
      <GambarSoal url={h.soal?.gambar} tinggi="max-h-[38vh]" className="shadow-2xl" />
      <HitungMundur sisaMs={(h.mulaiMs ?? 0) - kini} />
    </div>
  );
}
