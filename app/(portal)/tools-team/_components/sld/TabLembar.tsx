'use client';

import type { Dispatch, SetStateAction } from 'react';
import type { Sheet } from './usePintasanSLD';
export const LEMBAR = [[1, 'Diagram'], [2, 'Koneksi'], [3, 'BOQ']] as const;

interface TabLembarProps {
  tanpaKoneksi: boolean;
  sheet: Sheet;
  setSheet: Dispatch<SetStateAction<Sheet>>;
  simpleMode: boolean;
}

export function TabLembar({ tanpaKoneksi, sheet, setSheet, simpleMode }: TabLembarProps) {
  return (
    <div className="flex rounded-lg bg-slate-100 p-0.5" role="tablist" aria-label="Lembar">
      {LEMBAR.map(([n, l]) => {
        const mati = n === 2 && tanpaKoneksi;
        return (
          <button key={n} type="button" role="tab" aria-selected={sheet === n} onClick={() => setSheet(n)} disabled={mati}
            title={mati ? 'Sheet 2 dimatikan (Pengaturan)' : n > 1 && simpleMode ? 'Tidak ikut ekspor mode Simple' : undefined}
            className={`h-7 px-2.5 rounded-md text-[12px] font-bold transition-colors duration-150 disabled:opacity-40 disabled:cursor-not-allowed ${
              sheet === n ? 'bg-white text-blue-700 shadow-sm' : 'text-slate-600 hover:text-slate-900'}`}>
            <span className="text-slate-600 font-semibold">Sheet {n}</span> {l}
          </button>
        );
      })}
    </div>
  );
}
