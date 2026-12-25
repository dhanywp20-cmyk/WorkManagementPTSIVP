'use client';

import type { Dispatch, SetStateAction } from 'react';
import { TombolEkspor } from '@/components/ui/TombolEkspor';
import type { RingkasanProject } from '@/lib/proyek/ringkasan';
import type { Ekspor } from '@/lib/dokumen/ekspor-tabel';
import type { FilterStatus, FilterTipe } from './useSaringProject';
import { STATUS_PROJECT, TIPE_CFG } from './tampilan';

interface SaringanProjectProps {
  cari: string;
  setCari: Dispatch<SetStateAction<string>>;
  filterStatus: FilterStatus;
  setFilterStatus: Dispatch<SetStateAction<FilterStatus>>;
  adaFilterAktif: boolean;
  resetFilter: () => void;
  tersaring: RingkasanProject[];
  dataEkspor: () => Ekspor<RingkasanProject>;
  daftar: RingkasanProject[];
  filterTipe: FilterTipe;
  setFilterTipe: Dispatch<SetStateAction<FilterTipe>>;
  dimuatPada: Date | null;
}

export function SaringanProject({
  cari, setCari, filterStatus, setFilterStatus, adaFilterAktif, resetFilter, tersaring, dataEkspor, daftar,
  filterTipe, setFilterTipe, dimuatPada,
}: SaringanProjectProps) {
  return (
    <>
      <div className="flex flex-wrap items-center gap-2">
        <input aria-label="Cari project" value={cari} onChange={e => setCari(e.target.value)}
          placeholder="Cari nama project, kode PRJ, customer, lokasi, atau sales…"
          className="flex-1 min-w-[220px] px-3.5 py-2.5 rounded-md text-sm font-medium outline-hidden bg-white border border-slate-300 text-slate-800 focus:ring-2 focus:ring-indigo-400" />
        {(['semua', 'active', 'done', 'archived'] as FilterStatus[]).map(s => {
          const aktif = filterStatus === s;
          return (
            <button key={s} onClick={() => setFilterStatus(s)}
              className="px-3.5 py-2 rounded-md text-xs font-bold transition-all"
              style={aktif
                ? { background: '#0f172a', color: '#fff', border: '1px solid transparent' }
                : { background: '#fff', color: '#475569', border: '1px solid #cbd5e1' }}>
              {s === 'semua' ? 'Semua' : STATUS_PROJECT[s]}
            </button>
          );
        })}
        {adaFilterAktif && (
          <button type="button" onClick={resetFilter}
            className="px-3.5 py-2 rounded-md text-xs font-bold bg-white border border-slate-300 text-slate-600 hover:bg-slate-50">
            Reset filter
          </button>
        )}
        <TombolEkspor jumlah={tersaring.length} data={dataEkspor} />
      </div>
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 -mt-1 text-[11.5px] text-slate-600 bg-white/90 rounded-lg border border-slate-200 px-3 py-1.5">
        <span className="font-semibold text-slate-700">{tersaring.length} dari {daftar.length} project</span>
        {filterTipe !== 'semua' && (
          <button type="button" onClick={() => setFilterTipe('semua')} className="px-2 py-0.5 rounded-full bg-slate-900 text-white font-bold">
            Punya {TIPE_CFG[filterTipe].pendek} ✕
          </button>
        )}
        {!!cari.trim() && (
          <button type="button" onClick={() => setCari('')} className="px-2 py-0.5 rounded-full bg-slate-900 text-white font-bold max-w-[16rem] truncate">
            &quot;{cari.trim()}&quot; ✕
          </button>
        )}
        <span>
          Angka = jumlah record Request Schedule / Ticket / Design / Form Review yang dihubungkan ke project (semua status).
          Aktivitas terakhir = tanggal terbaru di antaranya - bisa tanggal jadwal yang akan datang.
        </span>
        {dimuatPada && <span className="text-slate-400">Dimuat {dimuatPada.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })}</span>}
      </div>
    </>
  );
}
