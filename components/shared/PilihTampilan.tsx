'use client';
import { useSyncExternalStore } from 'react';
import { CalendarDays, Columns3, List, type LucideIcon } from 'lucide-react';

export const OPSI_DAFTAR_PAPAN = [['daftar', 'Daftar', List], ['papan', 'Papan', Columns3]] as const;
export const OPSI_DAFTAR_KALENDER = [['daftar', 'Daftar', List], ['kalender', 'Kalender', CalendarDays]] as const;
export const NILAI_DAFTAR_PAPAN = ['daftar', 'papan'] as const;
export const NILAI_DAFTAR_KALENDER = ['daftar', 'kalender'] as const;

const ACARA = 'pts:tampilan';
const kunciLokal = (k: string) => `tampilan-${k}`;
const langgan = (f: () => void) => {
  window.addEventListener(ACARA, f);
  window.addEventListener('storage', f);
  return () => { window.removeEventListener(ACARA, f); window.removeEventListener('storage', f); };
};
const baca = (k: string) => { try { return localStorage.getItem(kunciLokal(k)); } catch { return null; } };

export function useTampilan<T extends string>(kunci: string, opsi: readonly T[], awal: T): [T, (v: T) => void] {
  const v = useSyncExternalStore(langgan, () => baca(kunci), () => null);
  const nilai = v && (opsi as readonly string[]).includes(v) ? (v as T) : awal;
  const atur = (x: T) => {
    try { localStorage.setItem(kunciLokal(kunci), x); } catch { return; }
    window.dispatchEvent(new Event(ACARA));
  };
  return [nilai, atur];
}

export function PilihTampilan<T extends string>({ nilai, opsi, onPilih, label = 'Tampilan' }: {
  nilai: T; opsi: readonly (readonly [T, string, LucideIcon])[]; onPilih: (v: T) => void; label?: string;
}) {
  return (
    <div className="inline-flex rounded-lg bg-slate-100 p-0.5" role="radiogroup" aria-label={label}>
      {opsi.map(([k, l, Ikon]) => (
        <button key={k} type="button" role="radio" aria-checked={nilai === k} onClick={() => onPilih(k)} title={`Tampilan ${l.toLowerCase()}`}
          className={`inline-flex items-center gap-1.5 h-7 px-2.5 rounded-md text-xs font-semibold transition-colors duration-150 focus:outline-hidden focus-visible:ring-2 focus-visible:ring-slate-400 ${
            nilai === k ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-800'}`}>
          <Ikon size={14} aria-hidden="true" /> {l}
        </button>
      ))}
    </div>
  );
}
