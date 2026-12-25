'use client';

import { Play, Pause, SkipForward, BarChart3, RotateCcw } from 'lucide-react';
import type { AksiLive } from '@/lib/kuis/live';
import { tombolUtama, tombolKecil } from './gaya-host';

interface KakiHostProps {
  keteranganOtomatis: string | null;
  berjalan: boolean;
  dijeda: boolean;
  sibuk: boolean;
  aksi: (a: AksiLive | 'live_keluarkan', tambahan?: Record<string, unknown>) => Promise<void>;
  tahap: 'siap' | 'soal' | 'hasil' | 'papan' | 'selesai' | null;
  onHasil: () => void;
}

export function KakiHost({ keteranganOtomatis, berjalan, dijeda, sibuk, aksi, tahap, onHasil }: KakiHostProps) {
  return (
    <footer className="shrink-0 flex items-center justify-end gap-3 flex-wrap px-6 pb-4">
      {keteranganOtomatis && (
        <span className="mr-auto rounded-full bg-black/25 px-4 py-2 text-[14px] font-bold tabular-nums">{keteranganOtomatis}</span>
      )}
      {berjalan && (
        dijeda ? (
          <button type="button" className={tombolUtama} disabled={sibuk} onClick={() => void aksi('live_lanjutkan')}>
            <Play size={19} fill="currentColor" />Lanjutkan
          </button>
        ) : (
          <button type="button" className={`${tombolKecil} text-[15px]! px-4! py-3!`} disabled={sibuk} onClick={() => void aksi('live_jeda')}
            title="Bekukan waktu - untuk membaca soal atau diskusi">
            <Pause size={16} fill="currentColor" />Jeda
          </button>
        )
      )}
      {berjalan && (
        <button type="button" className={tombolUtama} disabled={sibuk || dijeda} onClick={() => void aksi('live_lewati')}>
          <SkipForward size={19} />Lewati
        </button>
      )}
      {tahap === 'selesai' && (
        <>
          <button type="button" className={`${tombolKecil} text-[15px]! px-4! py-3!`} onClick={onHasil}><BarChart3 size={16} />Hasil lengkap</button>
          <button type="button" className={tombolUtama} disabled={sibuk} onClick={() => void aksi('live_ulang')}><RotateCcw size={18} />Main lagi</button>
        </>
      )}
    </footer>
  );
}
