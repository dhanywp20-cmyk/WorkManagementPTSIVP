'use client';

import type { Dispatch, SetStateAction } from 'react';
import { IkonTeks } from '@/components/ui/Ikon';
import { denganNilai } from '@/lib/pengaturan/daftar-pilihan';
import type { PiketRow } from '@/lib/piket/inti';
import { NavigasiMinggu, ChipFilterAktif } from './BilahPiket';
import { DAYS_OF_WEEK } from './shared';

interface SaringanPiketProps {
  displayRows: PiketRow[];
  wLabel: string;
  wLabel2: string;
  isCurrWeek: boolean;
  setWeekStart: Dispatch<SetStateAction<Date>>;
  setShowCalendar: Dispatch<SetStateAction<boolean>>;
  search: string;
  filterDay: '' | 'Senin' | 'Selasa' | 'Rabu' | 'Kamis' | 'Jumat';
  filterTamu: boolean;
  filterKebutuhan: string[];
  filterInstansi: string[];
  filterDivision: string[];
  filterKegiatan: string[];
  setSearch: Dispatch<SetStateAction<string>>;
  setFilterDay: Dispatch<SetStateAction<'' | 'Senin' | 'Selasa' | 'Rabu' | 'Kamis' | 'Jumat'>>;
  setFilterTamu: Dispatch<SetStateAction<boolean>>;
  setFilterKebutuhan: Dispatch<SetStateAction<string[]>>;
  setFilterInstansi: Dispatch<SetStateAction<string[]>>;
  setFilterDivision: Dispatch<SetStateAction<string[]>>;
  setFilterKegiatan: Dispatch<SetStateAction<string[]>>;
  daftarKegiatan: string[];
}

export function SaringanPiket({
  displayRows, wLabel, wLabel2, isCurrWeek, setWeekStart, setShowCalendar, search, filterDay, filterTamu,
  filterKebutuhan, filterInstansi, filterDivision, filterKegiatan, setSearch, setFilterDay, setFilterTamu,
  setFilterKebutuhan, setFilterInstansi, setFilterDivision, setFilterKegiatan, daftarKegiatan,
}: SaringanPiketProps) {
  return (
    <div className="px-5 py-3.5 border-b border-gray-200 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 flex-wrap">
          <span className="text-xs font-bold text-gray-500 uppercase tracking-widest">Schedule Piket</span>
          <span className="bg-gray-100 text-gray-600 text-xs font-bold px-2.5 py-1 rounded-full">{displayRows.length}</span>
          <NavigasiMinggu wLabel={wLabel} wLabel2={wLabel2} isCurrWeek={isCurrWeek} setWeekStart={setWeekStart} />
        </div>
        <div className="flex items-center gap-2">
          <button onClick={()=>setShowCalendar(true)}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold transition-all border"
            style={{background:'rgba(37,99,235,0.06)',borderColor:'rgba(37,99,235,0.25)',color:'#2563eb'}}>
            <IkonTeks nama="📅" />Show Calendar
          </button>
          {(search||filterDay||filterTamu||filterKebutuhan.length>0||filterInstansi.length>0||filterDivision.length>0||filterKegiatan.length>0)&&(
            <button onClick={()=>{setSearch('');setFilterDay('');setFilterTamu(false);setFilterKebutuhan([]);setFilterInstansi([]);setFilterDivision([]);setFilterKegiatan([]);}}
              className="px-3 py-2 rounded-xl text-xs font-semibold" style={{background:'rgba(220,38,38,0.08)',border:'1px solid rgba(220,38,38,0.2)',color:'#dc2626'}}>
              ✕ Reset Filter
            </button>
          )}
        </div>
      </div>
      <div className="flex flex-wrap gap-2 items-center">
        <div className="relative flex-1 min-w-[160px]">
          <svg aria-hidden="true" focusable="false" className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"/>
          </svg>
          <input aria-label="Cari nama, instansi, kegiatan..." value={search} onChange={e=>setSearch(e.target.value)} placeholder="Cari nama, instansi, kegiatan..."
            className="w-full pl-9 pr-4 py-2 rounded-xl text-sm outline-hidden" style={{background:'rgba(248,250,252,0.9)',border:'1px solid rgba(0,0,0,0.1)'}}/>
        </div>
        <select aria-label="Semua Hari" value={filterDay} onChange={e=>setFilterDay(e.target.value as any)} className="px-3 py-2 rounded-xl text-xs font-semibold outline-hidden bg-white" style={{border:'1px solid rgba(0,0,0,0.1)'}}>
          <option value="">Semua Hari</option>{DAYS_OF_WEEK.map(d=><option key={d} value={d}>{d}</option>)}
        </select>
        <select aria-label="Semua Kegiatan" value={filterKegiatan.length>1?'__banyak':filterKegiatan[0]??''}
          onChange={e=>setFilterKegiatan(e.target.value&&e.target.value!=='__banyak'?[e.target.value]:[])} className="px-3 py-2 rounded-xl text-xs font-semibold outline-hidden bg-white" style={{border:'1px solid rgba(0,0,0,0.1)'}}>
          <option value="">Semua Kegiatan</option>{filterKegiatan.length>1&&<option value="__banyak" disabled>{filterKegiatan.length} kegiatan dipilih</option>}{denganNilai(daftarKegiatan, filterKegiatan[0]??null).map(j=><option key={j} value={j}>{j}</option>)}
        </select>
        <button onClick={()=>setFilterTamu(f=>!f)} className="px-3 py-2 rounded-xl text-xs font-semibold border"
          style={filterTamu?{background:'rgba(16,185,129,0.12)',borderColor:'rgba(16,185,129,0.4)',color:'#047857'}:{background:'transparent',borderColor:'rgba(0,0,0,0.1)',color:'#64748b'}}>
          <IkonTeks nama="🏢" />Ada Tamu
        </button>
      </div>
      <ChipFilterAktif filterInstansi={filterInstansi} setFilterInstansi={setFilterInstansi} filterKebutuhan={filterKebutuhan}
        setFilterKebutuhan={setFilterKebutuhan} filterDivision={filterDivision} setFilterDivision={setFilterDivision}
        filterKegiatan={filterKegiatan} setFilterKegiatan={setFilterKegiatan} />
    </div>
  );
}
