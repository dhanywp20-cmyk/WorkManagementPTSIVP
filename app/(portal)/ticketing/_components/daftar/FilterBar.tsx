'use client';
import { Ico } from '../Ico';
import { TAHUN_TERBARU, RENTANG_BULAN_TIKET } from '../shared';
import { Ikon, IkonTeks } from '@/components/ui/Ikon';
import { FilterLipat } from '@/components/ui/FilterLipat';
import { useKonteksTicket } from '../KonteksTicket';
import { banyakPilihan, teksPilihan, uraiPilihan } from '@/lib/kuis/pilihan-ganda';
import { TombolEkspor } from '@/components/ui/TombolEkspor';
import { dataEksporTiket } from '../data/data-ekspor';
import { NILAI_DAFTAR_PAPAN, OPSI_DAFTAR_PAPAN, PilihTampilan, useTampilan } from '@/components/ui/PilihTampilan';

export function FilterBar() {
  const k = useKonteksTicket();
  const { teamMembers, currentUser } = k.sesi;
  const { canManageTickets } = k.izin;
  const { fetchData, loading, ticketsLoading, filteredTickets, isTicketOverdue } = k.data;
  const {
    searchProject, setSearchProject, searchSalesName, setSearchSalesName, searchProduct, setSearchProduct, setProductFilter, handlerFilter, setHandlerFilter,
    selectedHandlerTeam, filterStatus, setFilterStatus, filterYear, setFilterYear, availableYears, salesDivisionFilter, setSalesDivisionFilter, productFilter
  } = k.filter;
  const { selectMode, setSelectMode, setSelectedIds, selectedIds, bulkDeleting, setBulkConfirm } = k.pilih;
  const { jalankanEksporExcel: onExport } = k.aksi;
  const [tampilan, setTampilan] = useTampilan('ticketing', NILAI_DAFTAR_PAPAN, 'daftar');
  return (
    <>
      <div className="flex flex-wrap items-center justify-between px-3 py-2 sm:px-6 sm:py-4 border-b" style={{ borderBottom: "1px solid rgba(0,0,0,0.07)" }}>
        <div className="flex items-center gap-3">
          <span className="text-xs font-bold text-gray-500 uppercase tracking-widest">Ticket List</span>
          <span className="bg-gray-100 text-gray-600 text-xs font-bold px-2.5 py-1 rounded-full">{ticketsLoading ? "..." : filteredTickets.length}</span>
          <PilihTampilan label="Tampilan ticket" nilai={tampilan} opsi={OPSI_DAFTAR_PAPAN} onPilih={setTampilan} />
        </div>
        <div className="flex items-center gap-2 mt-2 sm:mt-0">
          {canManageTickets && (
            <button onClick={() => { setSelectMode(m => !m); setSelectedIds(new Set()); }}
              className={`inline-flex items-center gap-1.5 h-8 px-3 rounded-lg text-xs font-semibold border transition-colors focus:outline-hidden focus-visible:ring-2 focus-visible:ring-offset-1 focus-visible:ring-slate-400 ${selectMode
                ? 'bg-rose-50 border-rose-300 text-rose-700 hover:bg-rose-100'
                : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'}`}>
              <Ico name={selectMode ? "close" : "check"} className="w-3.5 h-3.5" />
              {selectMode ? 'Batal' : 'Select'}
            </button>
          )}
          <button onClick={() => fetchData()} disabled={loading}
            className={`inline-flex items-center gap-1.5 h-8 px-3 rounded-lg text-xs font-semibold border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 transition-colors disabled:opacity-60
              focus:outline-hidden focus-visible:ring-2 focus-visible:ring-offset-1 focus-visible:ring-slate-400`}>
            <Ico name="refresh" className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </button>
          <TombolEkspor jumlah={filteredTickets.length} excel={onExport} data={() => dataEksporTiket(filteredTickets, isTicketOverdue,
            [['Project', searchProject], ['Sales', searchSalesName], ['Product', searchProduct], ['Handler', handlerFilter], ['Status', filterStatus === 'All' ? '' : filterStatus]])} />
        </div>
      </div>

      <div className="px-3 py-2 sm:px-6 sm:py-3 border-b border-gray-100" style={{ background: "rgba(255,255,255,0.97)" }}>
        <FilterLipat kelas="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-6 gap-1.5 sm:gap-3" aktif={[searchSalesName, searchProduct, handlerFilter, filterStatus, salesDivisionFilter]}>
          <div>
            <label className="block text-[11px] font-bold text-gray-500 uppercase tracking-wider mb-0.5 sm:mb-1">Cari Project / Location</label>
            <div className="relative">
              <Ico name="search" className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-500" />
              <input aria-label="Search project / lokasi..."
                type="text"
                value={searchProject}
                onChange={(e) => setSearchProject(e.target.value)}
                placeholder="Cari project / lokasi..."
                className="w-full rounded-xl pl-8 pr-4 py-1 sm:py-2 text-sm outline-hidden transition-all bg-gray-50 border border-gray-200 focus:bg-white focus:border-red-300"
              />
            </div>
          </div>
          <div>
            <label className="block text-[11px] font-bold text-gray-500 uppercase tracking-wider mb-0.5 sm:mb-1">Cari Sales Name</label>
            <div className="relative">
              <Ico name="user" className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-500" />
              <input aria-label="Search sales name..."
                type="text"
                value={searchSalesName}
                onChange={(e) => setSearchSalesName(e.target.value)}
                placeholder="Cari sales name..."
                className="w-full rounded-xl pl-8 pr-4 py-1 sm:py-2 text-sm outline-hidden transition-all bg-gray-50 border border-gray-200 focus:bg-white focus:border-red-300"
              />
            </div>
          </div>
          <div>
            <label className="block text-[11px] font-bold text-gray-500 uppercase tracking-wider mb-0.5 sm:mb-1">Product</label>
            <div className="relative">
              <Ico name="package" className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-500" />
              <input aria-label="Cari product..."
                type="text"
                value={searchProduct}
                onChange={(e) => { setSearchProduct(e.target.value); setProductFilter(null); }}
                placeholder="Cari product..."
                className="w-full rounded-xl pl-8 pr-4 py-1 sm:py-2 text-sm outline-hidden transition-all bg-gray-50 border border-gray-200 focus:bg-white focus:border-red-300"
              />
            </div>
          </div>
          <div>
            <label className="block text-[11px] font-bold text-gray-500 uppercase tracking-wider mb-0.5 sm:mb-1">Team Handler</label>
            <div className="relative">
              <Ico name="users" className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-500" />
              <select aria-label="All Handlers"
                value={handlerFilter || ""}
                onChange={(e) => setHandlerFilter(e.target.value || null)}
                className="w-full rounded-xl pl-8 pr-4 py-1 sm:py-2 text-sm outline-hidden transition-all bg-gray-50 border border-gray-200 focus:bg-white focus:border-red-300 appearance-none cursor-pointer"
              >
                <option value="">All Handlers</option>
                {banyakPilihan(handlerFilter) && <option value={handlerFilter ?? ""} disabled>{uraiPilihan(handlerFilter, '').length} handler dipilih</option>}
                {teamMembers.filter(m => m.team_type?.startsWith(`Team ${selectedHandlerTeam}`)).map((m) => (
                  <option key={m.id} value={m.name}>{m.name}</option>
                ))}
              </select>
              <Ico name="chevron" className="absolute right-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-500 pointer-events-none" />
            </div>
          </div>
          <div>
            <label className="block text-[11px] font-bold text-gray-500 uppercase tracking-wider mb-0.5 sm:mb-1">Status</label>
            <div className="relative">
              <Ico name="tag" className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-500" />
              <select aria-label="All Status"
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
                className="w-full rounded-xl pl-8 pr-4 py-1 sm:py-2 text-sm outline-hidden transition-all bg-gray-50 border border-gray-200 focus:bg-white focus:border-red-300 appearance-none cursor-pointer"
              >
                <option value="All">All Status</option>
                {banyakPilihan(filterStatus) && <option value={filterStatus} disabled>{uraiPilihan(filterStatus, "All").length} status dipilih</option>}
                <option value="Waiting Approval">Waiting Approval</option>
                <option value="Pending">Pending</option>
                <option value="Call">Call</option>
                <option value="Onsite">Onsite</option>
                <option value="In Progress">In Progress</option>
                <option value="Solved">Solved</option>
                {(currentUser?.role === "admin" || currentUser?.role === "superadmin") && (
                  <>
                    <option value="Overdue">Overdue</option>
                    <option value="Solved Overdue">Solved Overdue</option>
                  </>
                )}
              </select>
              <Ico name="chevron" className="absolute right-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-500 pointer-events-none" />
            </div>
          </div>
          <div>
            <label className="block text-[11px] font-bold text-gray-500 uppercase tracking-wider mb-0.5 sm:mb-1">Filter Year</label>
            <div className="relative">
              <Ico name="calendar" className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-500" />
              <select aria-label="All Years"
                value={filterYear}
                onChange={(e) => setFilterYear(e.target.value)}
                className="w-full rounded-xl pl-8 pr-4 py-1 sm:py-2 text-sm outline-hidden transition-all bg-gray-50 border border-gray-200 focus:bg-white focus:border-red-300 appearance-none cursor-pointer"
              >
                <option value={TAHUN_TERBARU}>{RENTANG_BULAN_TIKET} Bulan Terakhir</option>
                {availableYears.map((year) => (<option key={year} value={year}>{year}</option>))}
              </select>
              <Ico name="chevron" className="absolute right-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-500 pointer-events-none" />
            </div>
          </div>
        </FilterLipat>
      </div>

      {selectMode && canManageTickets && selectedIds.size > 0 && (
        <div className="px-3 py-1.5 sm:px-6 sm:py-2.5 flex items-center justify-between border-b border-gray-200" style={{ background: 'rgba(220,38,38,0.07)' }}>
          <span className="text-sm font-bold text-red-700">{selectedIds.size} ticket dipilih</span>
          <div className="flex items-center gap-2">
            <button onClick={() => setSelectedIds(new Set())}
              className="text-xs text-gray-500 px-3 py-1.5 rounded-lg border border-gray-300 hover:bg-gray-50">Batal Pilih</button>
            <button onClick={() => setBulkConfirm(true)} disabled={bulkDeleting}
              className="tombol-bahaya text-xs font-bold px-4 py-1.5 rounded-kontrol disabled:opacity-50 flex items-center gap-1">
              {bulkDeleting ? '⏳ Menghapus...' : `🗑️ Hapus ${selectedIds.size} Ticket`}
            </button>
          </div>
        </div>
      )}

      {(filterStatus !== "All" || handlerFilter || salesDivisionFilter || productFilter || searchProject || searchSalesName || searchProduct) && (
        <div className="px-3 py-1.5 sm:px-6 sm:py-2.5 border-b border-gray-100 flex flex-wrap gap-1.5 sm:gap-2 items-center" style={{ background: "rgba(255,255,255,0.97)" }}>
          <span className="text-[11px] font-bold text-gray-500 uppercase tracking-widest">Filter Aktif:</span>
          {filterStatus !== "All" && (
            <button
              onClick={() => setFilterStatus("All")}
              className="flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold text-white transition-all hover:opacity-80"
              style={{ background: "#d97706" }}
            >Status: {teksPilihan(filterStatus, "All")} ✕</button>
          )}
          {handlerFilter && (
            <button
              onClick={() => setHandlerFilter(null)}
              className="flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold text-white transition-all hover:opacity-80"
              style={{ background: "#7c3aed" }}
            >Handler: {teksPilihan(handlerFilter, '')} ✕</button>
          )}
          {salesDivisionFilter && (
            <button
              onClick={() => setSalesDivisionFilter(null)}
              className="flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold text-white transition-all hover:opacity-80"
              style={{ background: "#ec4899" }}
            >Division: {teksPilihan(salesDivisionFilter, '')} ✕</button>
          )}
          {productFilter && (
            <button
              onClick={() => { setProductFilter(null); setSearchProduct(""); }}
              className="flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold text-white transition-all hover:opacity-80"
              style={{ background: "#6366f1" }}
            ><Ikon nama="📦" ukuran="1em" className="inline-block align-[-0.12em]" /> {teksPilihan(productFilter, '')} ✕</button>
          )}
          {searchProject && (
            <button
              onClick={() => setSearchProject("")}
              className="flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold text-white transition-all hover:opacity-80"
              style={{ background: "#475569" }}
            ><Ikon nama="🔍" ukuran="1em" className="inline-block align-[-0.12em]" /> {searchProject} ✕</button>
          )}
          {searchSalesName && (
            <button
              onClick={() => setSearchSalesName("")}
              className="flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold text-white transition-all hover:opacity-80"
              style={{ background: "#475569" }}
            ><Ikon nama="👤" ukuran="1em" className="inline-block align-[-0.12em]" /> {searchSalesName} ✕</button>
          )}
          <button onClick={() => { setFilterStatus("All"); setHandlerFilter(null); setSalesDivisionFilter(null); setProductFilter(null); setSearchProduct(""); setSearchProject(""); setSearchSalesName(""); }}
            className="flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold transition-all hover:opacity-80" style={{
              background: "rgba(220,38,38,0.12)",
              color: "#dc2626",
              border: "1px solid rgba(220,38,38,0.25)",
            }}><IkonTeks nama="🗑" />Reset Semua</button>
        </div>
      )}
    </>
  );
}
