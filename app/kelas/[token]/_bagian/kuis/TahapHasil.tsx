'use client';

import { Check, X } from 'lucide-react';
import { formatPoin, WARNA_PILIHAN } from '@/components/kuis-live/Tema';
import { KeteranganPosisi } from './KeteranganPosisi';
import type { KeadaanPeserta } from '@/lib/kuis/live-server';

interface TahapHasilProps {
  benar: boolean | null;
  live: KeadaanPeserta;
  kunci: 'A' | 'B' | 'C' | 'D' | null;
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

export function TahapHasil({ benar, live, kunci, posisi }: TahapHasilProps) {
  return (
    <div className="m-auto text-center space-y-4 max-w-sm w-full">
      <div className="mx-auto w-24 h-24 rounded-full bg-white/20 border-4 border-white flex items-center justify-center">
        {benar ? <Check size={56} strokeWidth={3.5} /> : <X size={56} strokeWidth={3.5} />}
      </div>
      <p className="text-[34px] font-black drop-shadow-sm">{benar ? 'Benar!' : live.jawabanSaya ? 'Salah' : 'Waktu habis'}</p>
      {benar
        ? <p className="inline-block rounded-xl bg-black/30 px-5 py-2 text-[24px] font-black tabular-nums">+{formatPoin(live.jawabanSaya && 'poin' in live.jawabanSaya ? live.jawabanSaya.poin : 0)}</p>
        : kunci && live.soal && (
          <div className="rounded-2xl bg-black/25 p-3 space-y-2">
            <p className="text-[12px] font-black uppercase tracking-wider text-white/80">Jawaban benar</p>
            <div className="rounded-xl px-4 py-3 text-center" style={{ backgroundColor: WARNA_PILIHAN[kunci] }}>
              <span className="text-[16px] font-extrabold leading-snug wrap-break-word">{live.soal.pilihan[kunci]}</span>
            </div>
          </div>
        )}
      {posisi && <KeteranganPosisi posisi={posisi} />}
    </div>
  );
}
