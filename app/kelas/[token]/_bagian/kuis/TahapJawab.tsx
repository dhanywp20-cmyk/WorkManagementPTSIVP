'use client';

import { BilahWaktu, PILIHAN_KUIS, WARNA_PILIHAN, ukuranTeks } from '@/components/kuis-live/Tema';
import { GambarSoal } from '@/components/fitur/GambarSoal';
import type { Pilihan } from '@/lib/kuis/kelas-eksternal';
import type { KeadaanPeserta } from '@/lib/kuis/live-server';

interface TahapJawabProps {
  live: KeadaanPeserta;
  soal: NonNullable<KeadaanPeserta['soal']>;
  kini: number;
  jawab: (p: Pilihan) => Promise<void>;
  dijeda: boolean;
  pesan: string;
}

export function TahapJawab({ live, soal, kini, jawab, dijeda, pesan }: TahapJawabProps) {
  return (
    <div className="flex-1 flex flex-col gap-3">
      <BilahWaktu sisaMs={(live.tutupMs ?? 0) - kini} durasiMs={live.detik * 1000} />
      <p className="rounded-2xl bg-white text-slate-900 px-4 py-3.5 text-center text-[17px] sm:text-[20px] font-extrabold leading-snug shadow-lg">{soal.teks}</p>
      <GambarSoal url={soal.gambar} tinggi="max-h-40 sm:max-h-56" />
      <div className="flex-1 grid grid-cols-2 gap-2.5 sm:gap-3 auto-rows-fr min-h-[48vh]">
        {PILIHAN_KUIS.map(p => (
          <button key={p} type="button" onClick={() => void jawab(p)} aria-label={`Pilihan ${p}: ${soal.pilihan[p]}`} disabled={dijeda}
            className="rounded-2xl p-3 flex items-center justify-center text-center shadow-[0_6px_0_rgba(0,0,0,.25)] active:translate-y-1 active:shadow-[0_2px_0_rgba(0,0,0,.25)] transition-transform disabled:opacity-45 disabled:active:translate-y-0"
            style={{ backgroundColor: WARNA_PILIHAN[p] }}>
            <span className="font-extrabold leading-snug line-clamp-5 wrap-break-word"
              style={{ fontSize: ukuranTeks(soal.pilihan[p], [[25, 20], [60, 17], [9999, 15]]) }}>{soal.pilihan[p]}</span>
          </button>
        ))}
      </div>
      {pesan && <p className="rounded-xl bg-black/35 px-3 py-2 text-center text-[13px] font-bold">{pesan}</p>}
    </div>
  );
}
