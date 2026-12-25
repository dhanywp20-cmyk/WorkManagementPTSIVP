'use client';

import type { Dispatch, SetStateAction } from 'react';
import { banyakPilihan, uraiPilihan } from '@/lib/kuis/pilihan-ganda';
import { denganNilai } from '@/lib/pengaturan/daftar-pilihan';
import type { MovementLog } from './shared';

interface SaringanLogProps {
  loading: boolean;
  filteredLogs: MovementLog[];
  searchQuery: string;
  setSearchQuery: Dispatch<SetStateAction<string>>;
  filterStatus: string;
  setFilterStatus: Dispatch<SetStateAction<string>>;
  filterEvent: string;
  setFilterEvent: Dispatch<SetStateAction<string>>;
  daftarEvent: string[];
  filterPTS: string;
  setFilterPTS: Dispatch<SetStateAction<string>>;
  teamMembers: string[];
  filterYear: string;
  setFilterYear: Dispatch<SetStateAction<string>>;
  availableYears: string[];
  fetchLogs: () => Promise<void>;
  exportToExcel: () => void;
}

export function SaringanLog({
  loading, filteredLogs, searchQuery, setSearchQuery, filterStatus, setFilterStatus, filterEvent, setFilterEvent,
  daftarEvent, filterPTS, setFilterPTS, teamMembers, filterYear, setFilterYear, availableYears, fetchLogs,
  exportToExcel,
}: SaringanLogProps) {
  return (
    <div className="flex flex-wrap items-center justify-between px-3 py-2 sm:px-6 sm:py-4 gap-2 sm:gap-3" style={{borderBottom:'1px solid rgba(0,0,0,0.07)'}}>
      <div className="flex items-center gap-3">
        <span className="text-xs font-bold text-gray-500 uppercase tracking-widest">Movement Log</span>
        <span className="bg-amber-100 text-amber-700 text-xs font-bold px-2.5 py-1 rounded-full">{loading?'…':filteredLogs.length}</span>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <input aria-label="Cari project, type, SN, pihak luar" className="px-3 py-1.5 rounded-lg text-base sm:text-xs border border-gray-200 bg-gray-50 outline-hidden focus:border-amber-400 focus:bg-white transition-all w-52"
          placeholder="Project / Type / SN / Pihak Luar..." value={searchQuery} onChange={e=>setSearchQuery(e.target.value)}/>
        <select aria-label="Semua Status" className="px-2.5 py-1.5 rounded-lg text-base sm:text-xs border border-gray-200 bg-gray-50 outline-hidden focus:border-amber-400 cursor-pointer"
          value={filterStatus} onChange={e=>setFilterStatus(e.target.value)}>
          <option value="All">Semua Status</option>{banyakPilihan(filterStatus) && <option value={filterStatus} disabled>{uraiPilihan(filterStatus, 'All').length} status dipilih</option>}<option value="Masuk">Masuk</option><option value="Keluar">Keluar</option>
        </select>
        <select aria-label="Semua Event" className="px-2.5 py-1.5 rounded-lg text-base sm:text-xs border border-gray-200 bg-gray-50 outline-hidden focus:border-amber-400 cursor-pointer"
          value={filterEvent} onChange={e=>setFilterEvent(e.target.value)}>
          <option value="All">Semua Event</option>
          {banyakPilihan(filterEvent) && <option value={filterEvent} disabled>{uraiPilihan(filterEvent, 'All').length} event dipilih</option>}
          {denganNilai(daftarEvent, filterEvent === 'All' || banyakPilihan(filterEvent) ? null : filterEvent).map(ev=><option key={ev} value={ev}>{ev}</option>)}
        </select>
        <select aria-label="Semua Anggota" className="px-2.5 py-1.5 rounded-lg text-base sm:text-xs border border-gray-200 bg-gray-50 outline-hidden focus:border-amber-400 cursor-pointer"
          value={filterPTS} onChange={e=>setFilterPTS(e.target.value)}>
          <option value="All">Semua Anggota</option>
          {banyakPilihan(filterPTS) && <option value={filterPTS} disabled>{uraiPilihan(filterPTS, 'All').length} anggota dipilih</option>}
          {teamMembers.map(m=><option key={m} value={m}>{m}</option>)}
        </select>
        <select aria-label="Semua Tahun" className="px-2.5 py-1.5 rounded-lg text-base sm:text-xs border border-gray-200 bg-gray-50 outline-hidden focus:border-amber-400 cursor-pointer"
          value={filterYear} onChange={e=>setFilterYear(e.target.value)}>
          <option value="All">Semua Tahun</option>
          {availableYears.map(y=><option key={y} value={y}>{y}</option>)}
        </select>
        <button onClick={fetchLogs} disabled={loading}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border border-gray-200 text-gray-600 hover:bg-gray-100 disabled:opacity-60"
          style={{background:'white'}}>
          <svg aria-hidden="true" focusable="false" className={`w-3.5 h-3.5 ${loading?'animate-spin':''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"/>
          </svg>
          Refresh
        </button>
        <button onClick={exportToExcel} disabled={filteredLogs.length === 0}
          className="tombol-utama flex items-center gap-1.5 px-3 py-1.5 rounded-kontrol text-xs font-semibold border transition-all hover:opacity-90 disabled:opacity-40">
          <svg aria-hidden="true" focusable="false" className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"/>
          </svg>
          Export Excel
        </button>
      </div>
    </div>
  );
}
