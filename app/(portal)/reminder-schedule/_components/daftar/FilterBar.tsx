'use client';
import { banyakPilihan, teksPilihan } from '@/lib/kuis/pilihan-ganda';
import type { Dispatch, SetStateAction } from 'react';
import type { Reminder, Status } from '../shared';
import { STATUS_CONFIG, formatDate } from '../shared';
import { Ikon, IkonTeks } from '@/components/ui/Ikon';
import { FilterLipat } from '@/components/ui/FilterLipat';
import { TombolEkspor } from '@/components/ui/TombolEkspor';
import { NILAI_DAFTAR_KALENDER, OPSI_DAFTAR_KALENDER, PilihTampilan, useTampilan } from '@/components/ui/PilihTampilan';
import { dataEksporJadwal } from '../data/data-ekspor';
import { jumlahJadwal } from './olah-data';

export function FilterBar({
  filteredReminders, isAdmin, isManager,
  selectMode, setSelectMode, setSelectedIds,
  fetchReminders, listLoading, handleExportExcel,
  searchProject, setSearchProject, searchSales, setSearchSales,
  searchProduct, setSearchProduct, setProductFilter,
  searchTeamHandler, setSearchTeamHandler,
  filterStatus, setFilterStatus,
  filterYear, setFilterYear, availableYears,
  selectedIds, bulkDeleting, setBulkConfirm,
  filterCategory, setFilterCategory,
  searchDivisionSales, setSearchDivisionSales,
  selectedCalDay, setSelectedCalDay, productFilter,
}: {
  filteredReminders: Reminder[];
  isAdmin: boolean;
  isManager: boolean;
  selectMode: boolean;
  setSelectMode: Dispatch<SetStateAction<boolean>>;
  setSelectedIds: Dispatch<SetStateAction<Set<string>>>;
  fetchReminders: () => void;
  listLoading: boolean;
  handleExportExcel: () => void;
  searchProject: string;
  setSearchProject: (v: string) => void;
  searchSales: string;
  setSearchSales: (v: string) => void;
  searchProduct: string;
  setSearchProduct: (v: string) => void;
  setProductFilter: (v: string | null) => void;
  searchTeamHandler: string;
  setSearchTeamHandler: (v: string) => void;
  filterStatus: Status | 'all';
  setFilterStatus: (v: Status | 'all') => void;
  filterYear: string;
  setFilterYear: (v: string) => void;
  availableYears: string[];
  selectedIds: Set<string>;
  bulkDeleting: boolean;
  setBulkConfirm: Dispatch<SetStateAction<boolean>>;
  filterCategory: string;
  setFilterCategory: (v: string) => void;
  searchDivisionSales: string;
  setSearchDivisionSales: (v: string) => void;
  selectedCalDay: string | null;
  setSelectedCalDay: (v: string | null) => void;
  productFilter: string | null;
}) {
  const [mode, setMode] = useTampilan('jadwal', NILAI_DAFTAR_KALENDER, 'daftar');
  const jumlahDipilih = jumlahJadwal(filteredReminders.filter(r => selectedIds.has(r.id)));
  return (
    <>
      <div className="flex flex-wrap items-center justify-between px-3 py-2 sm:px-5 sm:py-3.5 border-b border-gray-100">
        <div className="flex items-center gap-3">
          <span className="text-xs font-bold text-gray-500 uppercase tracking-widest">Schedule List</span>
          <span className="bg-gray-100 text-gray-600 text-xs font-bold px-2.5 py-1 rounded-full" title="Jadwal multi-hari dihitung 1">{jumlahJadwal(filteredReminders)}</span>
          <PilihTampilan label="Tampilan jadwal" nilai={mode} opsi={OPSI_DAFTAR_KALENDER} onPilih={setMode} />
        </div>
        <div className="flex items-center gap-2">
          {(isAdmin || isManager) && (
            <button onClick={() => { setSelectMode(m => !m); setSelectedIds(new Set()); }}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all border ${selectMode ? 'bg-red-50 border-red-300 text-red-600' : 'bg-white border-gray-200 text-gray-600 hover:bg-gray-50'}`}>
              {selectMode ? '✕ Batal' : '☑ Select'}
            </button>
          )}
          <button onClick={fetchReminders} disabled={listLoading}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all hover:bg-gray-100 border border-gray-200 text-gray-600 disabled:opacity-60 bg-white">
            <svg aria-hidden="true" focusable="false" className={`w-3.5 h-3.5 ${listLoading ? 'animate-spin' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
            </svg>
            Refresh
          </button>
          <TombolEkspor jumlah={filteredReminders.length} excel={handleExportExcel} data={() => dataEksporJadwal(filteredReminders,
            [
              ['Project', searchProject],
              ['Sales', searchSales],
              ['Product', searchProduct],
              ['Handler', searchTeamHandler],
              ['Status', filterStatus === 'all' ? '' : teksPilihan(filterStatus, 'all')],
              ['Kategori', filterCategory === 'all' ? '' : filterCategory],
            ])} />
        </div>
      </div>

      <div className="px-3 py-2 sm:px-5 sm:py-3 border-b border-gray-100" style={{ background: 'rgba(255,255,255,0.97)' }}>
        <FilterLipat kelas="grid grid-cols-2 sm:grid-cols-3 2xl:grid-cols-6 gap-1.5 sm:gap-2" aktif={[searchSales, searchProduct, searchTeamHandler, filterStatus, filterCategory, searchDivisionSales]}>
          <div>
            <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-0.5 sm:mb-1">Cari Project / Location</label>
            <div className="relative">
              <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-gray-500 text-[11px]"><Ikon nama="🔍" ukuran="1em" className="inline-block align-[-0.12em]" /></span>
              <input aria-label="Search project / lokasi..." value={searchProject} onChange={e => setSearchProject(e.target.value)}
                className="w-full rounded-lg pl-7 pr-3 py-1 sm:py-1.5 text-xs outline-hidden bg-gray-50 border border-gray-200 focus:bg-white focus:border-red-300 transition-all"
                placeholder="Cari project / lokasi..." />
            </div>
          </div>
          <div>
            <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-0.5 sm:mb-1">Cari Sales Name</label>
            <div className="relative">
              <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-gray-500 text-[11px]"><Ikon nama="👤" ukuran="1em" className="inline-block align-[-0.12em]" /></span>
              <input aria-label="Search sales..." value={searchSales} onChange={e => setSearchSales(e.target.value)}
                className="w-full rounded-lg pl-7 pr-3 py-1 sm:py-1.5 text-xs outline-hidden bg-gray-50 border border-gray-200 focus:bg-white focus:border-red-300 transition-all"
                placeholder="Cari sales..." />
            </div>
          </div>
          <div>
            <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-0.5 sm:mb-1"><IkonTeks nama="📦" />Product</label>
            <div className="relative">
              <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-gray-500 text-[11px]"><Ikon nama="📦" ukuran="1em" className="inline-block align-[-0.12em]" /></span>
              <input aria-label="Cari product..." value={searchProduct} onChange={e => { setSearchProduct(e.target.value); setProductFilter(null); }}
                className="w-full rounded-lg pl-7 pr-3 py-1 sm:py-1.5 text-xs outline-hidden bg-gray-50 border border-gray-200 focus:bg-white focus:border-red-300 transition-all"
                placeholder="Cari product..." />
            </div>
          </div>
          <div>
            <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-0.5 sm:mb-1">Team Handler</label>
            <div className="relative">
              <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-gray-500 text-[11px]"><Ikon nama="👷" ukuran="1em" className="inline-block align-[-0.12em]" /></span>
              <input aria-label="Search handler..." value={banyakPilihan(searchTeamHandler) ? teksPilihan(searchTeamHandler, '') : searchTeamHandler} onChange={e => setSearchTeamHandler(e.target.value)}
                className="w-full rounded-lg pl-7 pr-3 py-1 sm:py-1.5 text-xs outline-hidden bg-gray-50 border border-gray-200 focus:bg-white focus:border-purple-300 transition-all"
                placeholder="Cari handler..." />
            </div>
          </div>
          <div>
            <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-0.5 sm:mb-1">Status</label>
            <div className="relative">
              <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-gray-500 text-[11px]"><Ikon nama="🏷" ukuran="1em" className="inline-block align-[-0.12em]" /></span>
              <select aria-label="All Status" value={filterStatus} onChange={e => setFilterStatus(e.target.value as Status | 'all')}
                className="w-full rounded-lg pl-7 pr-3 py-1 sm:py-1.5 text-xs outline-hidden bg-gray-50 border border-gray-200 focus:bg-white focus:border-red-300 appearance-none cursor-pointer transition-all">
                <option value="all">All Status</option>
                {(Object.keys(STATUS_CONFIG) as Status[]).map(s => <option key={s} value={s}>{STATUS_CONFIG[s].label}</option>)}
              </select>
              <span className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-500 text-[11px] pointer-events-none">▼</span>
            </div>
          </div>
          <div>
            <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-0.5 sm:mb-1">Filter Year</label>
            <div className="relative">
              <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-gray-500 text-[11px]"><Ikon nama="📅" ukuran="1em" className="inline-block align-[-0.12em]" /></span>
              <select aria-label="All Years" value={filterYear} onChange={e => setFilterYear(e.target.value)}
                className="w-full rounded-lg pl-7 pr-3 py-1 sm:py-1.5 text-xs outline-hidden bg-gray-50 border border-gray-200 focus:bg-white focus:border-red-300 appearance-none cursor-pointer transition-all">
                <option value="all">All Years</option>
                {availableYears.map(y => <option key={y} value={y}>{y}</option>)}
              </select>
              <span className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-500 text-[11px] pointer-events-none">▼</span>
            </div>
          </div>
        </FilterLipat>
      </div>

      {selectMode && (isAdmin || isManager) && selectedIds.size > 0 && (
        <div className="px-3 py-1.5 sm:px-5 sm:py-2.5 flex items-center justify-between border-b border-gray-200" style={{ background: 'rgba(220,38,38,0.07)' }}>
          <span className="text-sm font-bold text-red-700">{jumlahDipilih} jadwal dipilih</span>
          <div className="flex items-center gap-2">
            <button onClick={() => setSelectedIds(new Set())} className="text-xs text-gray-500 px-3 py-1.5 rounded-lg border border-gray-300 hover:bg-gray-50">Batal Pilih</button>
            <button onClick={() => setBulkConfirm(true)} disabled={bulkDeleting}
              className="tombol-bahaya text-xs font-bold px-4 py-1.5 rounded-kontrol disabled:opacity-50 flex items-center gap-1">
              {bulkDeleting ? '⏳ Menghapus...' : `🗑️ Hapus ${jumlahDipilih}`}
            </button>
          </div>
        </div>
      )}

      {(filterCategory !== 'all' || filterStatus !== 'all' || searchSales || searchDivisionSales || searchTeamHandler || searchProject || selectedCalDay || productFilter || searchProduct) && (
        <div className="px-3 py-1.5 sm:px-5 sm:py-2.5 border-b border-gray-100 flex flex-wrap gap-1.5 sm:gap-2 items-center" style={{ background: 'rgba(255,255,255,0.97)' }}>
          <span className="text-[11px] font-bold text-gray-500 uppercase tracking-widest">Filter Aktif:</span>
          {filterCategory !== 'all' && <button onClick={() => setFilterCategory('all')}
            className="flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold text-white transition-all hover:opacity-80" style={{ background: '#7c3aed' }}><Ikon nama="🏷" ukuran="1em" className="inline-block align-[-0.12em]" /> {teksPilihan(filterCategory)} ✕</button>}
          {filterStatus !== 'all' && <button
            onClick={() => setFilterStatus('all')}
            className="flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold text-white transition-all hover:opacity-80"
            style={{ background: '#d97706' }}
          >Status: {STATUS_CONFIG[filterStatus as Status]?.label} ✕</button>}
          {searchSales && <button
            onClick={() => setSearchSales('')}
            className="flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold text-white transition-all hover:opacity-80"
            style={{ background: '#475569' }}
          ><Ikon nama="👤" ukuran="1em" className="inline-block align-[-0.12em]" /> {searchSales} ✕</button>}
          {searchDivisionSales && <button onClick={() => setSearchDivisionSales('')}
            className="flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold text-white transition-all hover:opacity-80" style={{ background: '#ec4899' }}>Division: {teksPilihan(searchDivisionSales, '')} ✕</button>}
          {searchTeamHandler && <button onClick={() => setSearchTeamHandler('')}
            className="flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold text-white transition-all hover:opacity-80" style={{ background: '#7c3aed' }}><Ikon nama="👷" ukuran="1em" className="inline-block align-[-0.12em]" /> {teksPilihan(searchTeamHandler, '')} ✕</button>}
          {searchProject && <button
            onClick={() => setSearchProject('')}
            className="flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold text-white transition-all hover:opacity-80"
            style={{ background: '#475569' }}
          ><Ikon nama="🔍" ukuran="1em" className="inline-block align-[-0.12em]" /> {searchProject} ✕</button>}
          {productFilter && <button onClick={() => { setProductFilter(null); setSearchProduct(''); }}
            className="flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold text-white transition-all hover:opacity-80" style={{ background: '#6366f1' }}><Ikon nama="📦" ukuran="1em" className="inline-block align-[-0.12em]" /> {teksPilihan(productFilter, '')} ✕</button>}
          {selectedCalDay && <button
            onClick={() => setSelectedCalDay(null)}
            className="flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold text-white transition-all hover:opacity-80"
            style={{ background: '#0891b2' }}
          ><Ikon nama="📅" ukuran="1em" className="inline-block align-[-0.12em]" /> {formatDate(selectedCalDay)} ✕</button>}
          <button onClick={() => {
            setFilterCategory('all');
            setFilterStatus('all');
            setSearchSales('');
            setSearchDivisionSales('');
            setSearchTeamHandler('');
            setSearchProject('');
            setSelectedCalDay(null);
            setProductFilter(null);
            setSearchProduct('');
          }}
            className="flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold transition-all hover:opacity-80" style={{
              background: 'rgba(220,38,38,0.12)',
              color: '#dc2626',
              border: '1px solid rgba(220,38,38,0.25)',
            }}><IkonTeks nama="🗑" />Reset Semua</button>
        </div>
      )}
    </>
  );
}
