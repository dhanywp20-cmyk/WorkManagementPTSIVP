'use client';

import { formatPoin } from '@/components/kuis-live/Tema';
import { KeteranganPosisi } from './KeteranganPosisi';
import type { KeadaanPeserta } from '@/lib/kuis/live-server';

interface TahapPapanProps {
  live: KeadaanPeserta;
  posisi: {
    peringkat: number;
    poin: number;
    benar: number;
    jumlah: number;
    atas: {
      nama: string;
      selisih: number;
    } | null;
  } | null;
}

export function TahapPapan({ live, posisi }: TahapPapanProps) {
  return (
    <div className="m-auto w-full max-w-md space-y-4">
      <p className="text-center text-[26px] font-black drop-shadow-sm">Papan Skor</p>
      <ol className="space-y-2">
        {(live.papan ?? []).map((b, i) => (
          <li key={i} className="flex items-center gap-3 rounded-xl bg-white text-slate-900 px-3 py-2.5 shadow-md">
            <span className="w-7 text-center text-[16px] font-black tabular-nums">{b.peringkat}</span>
            <span className="flex-1 min-w-0 truncate text-[15px] font-extrabold">{b.nama}</span>
            <span className="text-[15px] font-black tabular-nums">{formatPoin(b.poin)}</span>
          </li>
        ))}
      </ol>
      {posisi && <KeteranganPosisi posisi={posisi} />}
    </div>
  );
}
