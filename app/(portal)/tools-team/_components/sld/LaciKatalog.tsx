'use client';

import type { Dispatch, SetStateAction } from 'react';
import { X } from 'lucide-react';
import type { ConfirmState } from '@/components/dialog/ConfirmDialog';
import { LACI_KIRI } from './panel-geser';
import { PanelKatalog } from './panel/PanelKatalog';
import type { KeadaanSLD } from './useKeadaanSLD';
import type { KatalogTim } from './useKatalogTim';

interface LaciKatalogProps {
  kiri: boolean;
  setKiri: Dispatch<SetStateAction<boolean>>;
  a: KeadaanSLD;
  tim: KatalogTim;
  setKonfirmasi: Dispatch<SetStateAction<ConfirmState | null>>;
}

export function LaciKatalog({ kiri, setKiri, a, tim, setKonfirmasi }: LaciKatalogProps) {
  return (
    <section aria-label="Katalog perangkat" inert={!kiri} className={`${LACI_KIRI} ${kiri ? 'translate-x-0 opacity-100' : '-translate-x-[110%] opacity-0 pointer-events-none'}`}>
      <div className="flex items-center justify-between mb-2">
        <h2 className="text-[11px] font-bold uppercase tracking-[0.08em] text-slate-600">Perangkat</h2>
        <button type="button" onClick={() => setKiri(false)} aria-label="Tutup katalog perangkat" className="w-8 h-8 grid place-items-center rounded-lg text-slate-500 hover:bg-slate-100"><X size={16} /></button>
      </div>
      <PanelKatalog a={a} tim={tim} konfirmasi={setKonfirmasi} />
    </section>
  );
}
