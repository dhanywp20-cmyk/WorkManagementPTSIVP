'use client';

import { Trophy } from 'lucide-react';
import { Podium, formatPoin } from '@/components/kuis-live/Tema';
import type { KeadaanPeserta } from '@/lib/kuis/live-server';

interface TahapPodiumProps {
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
  live: KeadaanPeserta;
}

export function TahapPodium({ posisi, live }: TahapPodiumProps) {
  return (
    <div className="m-auto w-full max-w-md space-y-6 text-center">
      {posisi && posisi.peringkat <= 3 && posisi.poin > 0 ? (
        <div className="space-y-1">
          <Trophy size={48} className="mx-auto text-[#ffd34d] drop-shadow-sm" />
          <p className="text-[30px] font-black drop-shadow-sm">Juara {posisi.peringkat}!</p>
        </div>
      ) : (
        <p className="text-[26px] font-black drop-shadow-sm">Kuis selesai!</p>
      )}
      {(live.papan ?? []).length > 0 && <Podium juara={(live.papan ?? []).slice(0, 3)} />}
      {posisi && (
        <div className="rounded-2xl bg-white text-slate-900 p-4 shadow-xl">
          <p className="text-[13px] font-bold text-slate-500">Peringkat Anda</p>
          <p className="text-[34px] font-black tabular-nums leading-tight">{posisi.peringkat}<span className="text-[16px] text-slate-500"> dari {posisi.jumlah}</span></p>
          <p className="text-[14px] font-bold text-slate-600 tabular-nums">{formatPoin(posisi.poin)} poin · {posisi.benar} dari {live.total} benar</p>
        </div>
      )}
      <p className="text-[12.5px] font-bold text-white/80">Terima kasih atas partisipasinya.</p>
    </div>
  );
}
