'use client';

import { Check } from 'lucide-react';
import { GambarSoal } from '@/components/fitur/GambarSoal';
import { BilahWaktu, PILIHAN_KUIS, WARNA_PILIHAN } from '@/components/kuis-live/Tema';
import type { Pilihan } from '@/lib/kuis/kelas-eksternal';
import { Distribusi } from './Distribusi';
import type { KeadaanHost } from '@/lib/kuis/live-server';

interface TahapSoalProps {
  potong: string;
  huruf: (teks: string, tangga: [number, number][]) => number;
  h: KeadaanHost;
  soal: NonNullable<KeadaanHost['soal']>;
  tahap: 'soal' | 'hasil';
  kini: number;
  waktuHabis: boolean;
  skala: number | null;
}

export function TahapSoal({ potong, huruf, h, soal, tahap, kini, waktuHabis, skala }: TahapSoalProps) {
  return (
    <div className="flex-1 min-h-0 flex flex-col gap-4">
      <p className={`shrink-0 rounded-3xl bg-white text-slate-900 px-8 py-4 text-center font-black leading-tight shadow-2xl ${potong}`}
        style={{ fontSize: huruf(soal.teks, [[70, 34], [130, 28], [220, 24], [9999, 20]]) }}>{soal.teks}</p>
      <GambarSoal url={soal.gambar} tinggi="max-h-[30vh]" className="shrink-0 shadow-2xl" />

      {tahap === 'soal' ? (
        <div className="flex-1 min-h-0 grid grid-cols-[auto_1fr_auto] items-center gap-8">
          <div className="w-36 h-36 rounded-full bg-black/30 border-[6px] border-white flex items-center justify-center">
            <span className="text-[60px] font-black tabular-nums">{Math.max(0, Math.ceil(((h.tutupMs ?? 0) - kini) / 1000))}</span>
          </div>
          <div className="space-y-3">
            <BilahWaktu sisaMs={(h.tutupMs ?? 0) - kini} durasiMs={h.detik * 1000} />
            <div>
              <div className="flex justify-between text-[13px] font-extrabold text-white/85 mb-1">
                <span>Sudah menjawab</span><span className="tabular-nums">{h.jumlahMenjawab}/{h.pemain.length}</span>
              </div>
              <div className="h-3 rounded-full bg-black/25 overflow-hidden">
                <div className="h-full rounded-full bg-[#7ee081]" style={{ width: `${(h.jumlahMenjawab / Math.max(1, h.pemain.length)) * 100}%`, transition: 'width .4s' }} />
              </div>
            </div>
            {waktuHabis && <p className="text-[18px] font-black">Waktu habis.</p>}
          </div>
          <div className="text-center">
            <p className="text-[64px] font-black tabular-nums leading-none">{h.jumlahMenjawab}</p>
            <p className="text-[14px] font-bold text-white/80">Jawaban</p>
          </div>
        </div>
      ) : (
        <Distribusi distribusi={h.distribusi} kunci={h.kunci as Pilihan | null} />
      )}

      <div className="shrink-0 grid grid-cols-2 gap-3">
        {PILIHAN_KUIS.map(p => {
          const teks = soal.pilihan[p];
          const benar = tahap === 'hasil' && h.kunci === p;
          const redup = tahap === 'hasil' && !!h.kunci && !benar;
          return (
            <div key={p} className={`flex items-center gap-4 rounded-2xl shadow-[0_5px_0_rgba(0,0,0,.2)] transition-opacity ${skala ? 'px-6 py-3 min-h-[76px]' : 'px-4 py-3'}`}
              style={{ backgroundColor: WARNA_PILIHAN[p], opacity: redup ? 0.35 : 1 }}>
              <span className={`flex-1 font-extrabold leading-snug wrap-break-word ${potong}`}
                style={{ fontSize: huruf(teks, [[30, 24], [60, 20], [110, 17], [9999, 15]]) }}>{teks}</span>
              {benar && <Check size={34} strokeWidth={4} className="shrink-0" aria-label="Jawaban benar" />}
            </div>
          );
        })}
      </div>
    </div>
  );
}
