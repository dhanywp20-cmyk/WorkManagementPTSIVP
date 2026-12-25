'use client';

import type { Dispatch, SetStateAction } from 'react';
import { Play } from 'lucide-react';
import type { ConfirmState } from '@/components';
import type { KelasEksternal } from '@/lib/kuis/kelas-eksternal';
import type { AksiLive } from '@/lib/kuis/live';
import { tombolUtama } from './gaya-host';
import type { KeadaanHost } from '@/lib/kuis/live-server';

interface TahapLobiProps {
  skala: number | null;
  qr: string;
  kelas: KelasEksternal;
  h: KeadaanHost;
  sibuk: boolean;
  aksi: (a: AksiLive | 'live_keluarkan', tambahan?: Record<string, unknown>) => Promise<void>;
  setKonfirmasi: Dispatch<SetStateAction<ConfirmState | null>>;
}

export function TahapLobi({ skala, qr, kelas, h, sibuk, aksi, setKonfirmasi }: TahapLobiProps) {
  return (
    <div className={`flex-1 min-h-0 grid gap-6 ${skala ? 'grid-cols-[minmax(0,400px)_minmax(0,1fr)]' : 'grid-cols-1'}`}>
      <section className="rounded-3xl bg-white text-slate-900 p-6 shadow-2xl flex flex-col items-center justify-center gap-3 min-h-0">
        <p className="text-[14px] font-black uppercase tracking-[0.18em] text-slate-500">Pindai untuk bergabung</p>
        {qr ? <img src={qr} alt="QR untuk bergabung" className="w-full max-w-[340px] aspect-square" /> : <div className="w-full max-w-[340px] aspect-square rounded-xl bg-slate-100" />}
        <p className="text-[13px] font-semibold text-slate-500 text-center">Isi nama di HP, lalu tunggu kuis dimulai.</p>
      </section>
      <section className="min-w-0 min-h-0 flex flex-col gap-5">
        <div>
          <h1 className="text-[40px] font-black leading-tight drop-shadow-sm line-clamp-2">{kelas.judul}</h1>
          <p className="mt-1 text-[16px] font-bold text-white/85">{h.total} soal · {h.detik} detik per soal</p>
        </div>
        <div className="flex items-center gap-4 flex-wrap">
          <span className="rounded-2xl bg-black/30 px-5 py-3 text-[30px] font-black tabular-nums leading-none">{h.pemain.length}<span className="ml-2 text-[15px] font-bold text-white/80">pemain</span></span>
          <button type="button" className={tombolUtama} disabled={sibuk || h.pemain.length === 0 || h.total === 0} onClick={() => void aksi('live_mulai')}>
            <Play size={20} fill="currentColor" />Mulai
          </button>
          {h.pemain.length === 0 && <span className="text-[14px] font-bold text-white/80">Menunggu pemain pertama…</span>}
        </div>
        <div className="flex-1 min-h-0 overflow-y-auto flex flex-wrap content-start gap-2.5 pr-1">
          {h.pemain.map(p => (
            <button key={p.id} type="button" title="Klik untuk mengeluarkan"
              onClick={() => setKonfirmasi({
                message: `Keluarkan "${p.nama}"?`, description: 'Pemain ini harus mengisi nama lagi untuk ikut.',
                confirmLabel: 'Keluarkan', danger: true,
                onConfirm: async () => { setKonfirmasi(null); await aksi('live_keluarkan', { peserta_id: p.id }); },
              })}
              className="rounded-xl bg-black/30 hover:bg-red-600/80 px-4 py-2 text-[17px] font-extrabold transition-colors animate-[kuis-muncul_.35s_ease-out]">
              {p.nama}
            </button>
          ))}
        </div>
        <style>{'@keyframes kuis-muncul{0%{transform:scale(.6);opacity:0}100%{transform:scale(1);opacity:1}}'}</style>
      </section>
    </div>
  );
}
