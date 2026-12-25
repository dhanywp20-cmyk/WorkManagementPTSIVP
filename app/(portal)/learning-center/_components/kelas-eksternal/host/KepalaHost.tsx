'use client';

import { Users, SkipBack, RotateCcw, RefreshCcw, Square, Minimize, Maximize, X } from 'lucide-react';
import { LogoEvent, type TemaKuis } from '@/components/kuis-live/Tema';
import type { KelasEksternal } from '@/lib/kuis/kelas-eksternal';
import { tombolKecil } from './gaya-host';
import { keluarLayarPenuh, masukLayarPenuh } from './layar-penuh';
import type { KeadaanHost } from '@/lib/kuis/live-server';

interface KepalaHostProps {
  tema: TemaKuis;
  h: KeadaanHost | null;
  kelas: KelasEksternal;
  berjalan: boolean;
  mundur: () => void;
  sibuk: boolean;
  ulangSoal: () => void;
  dariAwal: () => void;
  akhiri: () => void;
  penuh: boolean;
  tutup: () => void;
}

export function KepalaHost({ tema, h, kelas, berjalan, mundur, sibuk, ulangSoal, dariAwal, akhiri, penuh, tutup }: KepalaHostProps) {
  return (
    <header className="flex items-center gap-3 px-6 pt-4 shrink-0">
      <LogoEvent url={tema.logo} tinggi={34} />
      <div className="flex-1 min-w-0">
        <p className="text-[11px] font-black uppercase tracking-[0.2em] text-white/70">Kuis Live{h && h.sesi > 1 ? ` · sesi ${h.sesi}` : ''}</p>
        <p className="truncate text-[17px] font-black">{kelas.judul}</p>
      </div>
      <span className="inline-flex items-center gap-1.5 rounded-full bg-black/25 px-3 py-1.5 text-[14px] font-black tabular-nums"><Users size={15} />{h?.pemain.length ?? 0}</span>
      {berjalan && (
        <>
          {h!.indeks > 0 && <button type="button" className={tombolKecil} onClick={mundur} disabled={sibuk} title="Mainkan lagi soal sebelumnya"><SkipBack size={13} />Mundur</button>}
          <button type="button" className={tombolKecil} onClick={ulangSoal} disabled={sibuk} title="Mainkan lagi soal ini"><RotateCcw size={13} />Ulang soal</button>
          <button type="button" className={tombolKecil} onClick={dariAwal} disabled={sibuk} title="Kembali ke lobi - sesi baru"><RefreshCcw size={13} />Dari awal</button>
          <button type="button" className={tombolKecil} onClick={akhiri} disabled={sibuk}><Square size={13} />Akhiri</button>
        </>
      )}
      <button type="button" className={tombolKecil} onClick={() => (penuh ? keluarLayarPenuh() : masukLayarPenuh())} title="Layar penuh">
        {penuh ? <Minimize size={15} /> : <Maximize size={15} />}
      </button>
      <button type="button" className={tombolKecil} onClick={tutup} aria-label="Tutup layar host"><X size={16} /></button>
    </header>
  );
}
