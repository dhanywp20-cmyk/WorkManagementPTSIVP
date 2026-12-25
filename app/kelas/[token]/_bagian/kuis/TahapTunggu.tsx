'use client';

import { Loader2 } from 'lucide-react';
import { WARNA_PILIHAN } from '@/components/kuis-live/Tema';
import type { JawabanLokal } from './useKuisLive';
import type { KeadaanPeserta } from '@/lib/kuis/live-server';

interface TahapTungguProps {
  pilihanku: 'A' | 'B' | 'C' | 'D' | null;
  live: KeadaanPeserta;
  lokalIni: JawabanLokal | null;
}

export function TahapTunggu({ pilihanku, live, lokalIni }: TahapTungguProps) {
  return (
    <div className="m-auto text-center space-y-5 max-w-sm">
      {pilihanku ? (
        <>
          <div className="mx-auto max-w-xs rounded-2xl px-5 py-5 shadow-xl" style={{ backgroundColor: WARNA_PILIHAN[pilihanku] }}>
            <p className="text-[18px] font-extrabold leading-snug wrap-break-word">{live.soal?.pilihan[pilihanku]}</p>
          </div>
          <p className="text-[26px] font-black drop-shadow-sm">Jawaban terkirim!</p>
          <p className="text-[14px] font-bold text-white/85">Menunggu hasil jawaban peserta lain.</p>
        </>
      ) : (
        <>
          <p className="text-[28px] font-black drop-shadow-sm">{lokalIni?.galat ?? 'Waktu habis!'}</p>
          <p className="text-[14px] font-bold text-white/85">Menunggu hasil…</p>
        </>
      )}
      <Loader2 size={30} className="mx-auto animate-spin text-white/80" />
    </div>
  );
}
