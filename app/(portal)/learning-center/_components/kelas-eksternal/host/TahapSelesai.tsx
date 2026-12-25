'use client';

import { Podium, formatPoin } from '@/components/kuis-live/Tema';
import type { KeadaanHost } from '@/lib/kuis/live-server';

interface TahapSelesaiProps {
  h: KeadaanHost;
  skala: number | null;
}

export function TahapSelesai({ h, skala }: TahapSelesaiProps) {
  return (
    <div className="m-auto w-full max-w-5xl space-y-5 text-center">
      <p className="text-[38px] font-black drop-shadow-sm">Selamat untuk para juara.</p>
      {(h.papan ?? []).length > 0
        ? <Podium juara={(h.papan ?? []).slice(0, 3)} besar />
        : <p className="text-[16px] font-bold text-white/80">Tidak ada pemain yang menjawab.</p>}
      {(h.papan ?? []).length > 3 && (
        <ol className={`mx-auto max-w-3xl grid gap-1.5 text-left ${skala ? 'grid-cols-2' : 'grid-cols-1'}`}>
          {(h.papan ?? []).slice(3, 9).map(b => (
            <li key={b.peserta_id} className="flex items-center gap-3 rounded-xl bg-black/25 px-4 py-2">
              <span className="w-7 text-center font-black tabular-nums">{b.peringkat}</span>
              <span className="flex-1 min-w-0 truncate font-bold">{b.nama}</span>
              <span className="font-black tabular-nums">{formatPoin(b.poin)}</span>
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}
