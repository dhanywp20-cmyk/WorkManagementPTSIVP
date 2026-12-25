'use client';

import { Check } from 'lucide-react';
import type { Pilihan } from '@/lib/kuis/kelas-eksternal';
import { PILIHAN_KUIS, WARNA_PILIHAN } from '@/components/kuis-live/Tema';

export function Distribusi({ distribusi, kunci }: { distribusi: Record<Pilihan, number> | null; kunci: Pilihan | null }) {
  const d = distribusi ?? { A: 0, B: 0, C: 0, D: 0 };
  const maks = Math.max(1, ...Object.values(d));
  return (
    <div className="flex-1 min-h-[120px] flex items-end justify-center gap-8">
      {PILIHAN_KUIS.map(p => (
        <div key={p} className="h-full w-28 flex flex-col items-center justify-end gap-2" style={{ opacity: kunci && kunci !== p ? 0.45 : 1 }}>
          <span className="flex items-center gap-1 text-[26px] font-black tabular-nums">
            {d[p]}{kunci === p && <Check size={24} strokeWidth={4} aria-label="Jawaban benar" />}
          </span>
          <div className="w-full rounded-xl" style={{ backgroundColor: WARNA_PILIHAN[p], height: `${8 + (d[p] / maks) * 72}%`, transition: 'height .5s ease-out' }} />
        </div>
      ))}
    </div>
  );
}
