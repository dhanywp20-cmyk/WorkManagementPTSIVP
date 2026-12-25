'use client';

import { StatsSection } from './daftar/StatsSection';
import { FilterBar } from './daftar/FilterBar';
import { ReminderListBody } from './daftar/ReminderListBody';
import { useKonteksJadwal } from './KonteksJadwal';
import { MiniCalendar } from './daftar/MiniCalendar';
import { KalenderJadwal } from './daftar/KalenderJadwal';
import { NILAI_DAFTAR_KALENDER, useTampilan } from '@/components/ui/PilihTampilan';

export function IsiJadwal() {
  const k = useKonteksJadwal();
  const { isAdmin, isGuest, isManager } = k.sesi;
  const { fetchReminders, filteredReminders, listLoading, reminders } = k.data;
  const { doneCount, pendingCount, productPieData, projectPieData, salesPieData, teamPtsPieData, todayCount, totalCount } = k.ringkasan;
  const {
    availableYears, filterCategory, filterStatus, filterYear, productFilter, searchDivisionSales, searchProduct, searchProject, searchSales, searchTeamHandler,
    selectedCalDay, setFilterCategory, setFilterStatus, setFilterYear, setProductFilter, setSearchDivisionSales, setSearchProduct, setSearchProject, setSearchSales,
    setSearchTeamHandler, setSelectedCalDay
  } = k.filter;
  const { calOnlyDay, calendarMonth, setCalOnlyDay, setCalendarMonth, view } = k.tampilan;
  const { bulkDeleting, selectMode, selectedIds, setBulkConfirm, setSelectMode, setSelectedIds } = k.pilih;
  const { handleExportExcel } = k.aksi;
  const [mode] = useTampilan('jadwal', NILAI_DAFTAR_KALENDER, 'daftar');
  return (
    <>
      <div className="flex-1 overflow-y-auto mx-auto w-full px-2.5 py-3 space-y-3 sm:px-5 sm:py-5 sm:space-y-4">
        {view === 'list' && (
          <>
            <StatsSection
              totalCount={totalCount}
              pendingCount={pendingCount}
              doneCount={doneCount}
              todayCount={todayCount}
              filterStatus={filterStatus}
              setFilterStatus={setFilterStatus}
              selectedCalDay={selectedCalDay}
              setSelectedCalDay={setSelectedCalDay}
              projectPieData={projectPieData}
              salesPieData={salesPieData}
              teamPtsPieData={teamPtsPieData}
              productPieData={productPieData}
              filterCategory={filterCategory}
              setFilterCategory={setFilterCategory}
              searchDivisionSales={searchDivisionSales}
              setSearchDivisionSales={setSearchDivisionSales}
              searchTeamHandler={searchTeamHandler}
              setSearchTeamHandler={setSearchTeamHandler}
              productFilter={productFilter}
              setProductFilter={setProductFilter}
            />

            <div className="flex flex-col xl:flex-row gap-4 items-stretch xl:items-start">

              <div className="flex-1 min-w-0 rounded-2xl overflow-hidden" style={{ background: 'rgba(255,255,255,0.97)', border: '1px solid rgba(200,200,200,0.6)', backdropFilter: 'blur(12px)' }}>

                <FilterBar
                  filteredReminders={filteredReminders}
                  isAdmin={isAdmin}
                  isManager={isManager}
                  selectMode={selectMode}
                  setSelectMode={setSelectMode}
                  setSelectedIds={setSelectedIds}
                  fetchReminders={fetchReminders}
                  listLoading={listLoading}
                  handleExportExcel={handleExportExcel}
                  searchProject={searchProject}
                  setSearchProject={setSearchProject}
                  searchSales={searchSales}
                  setSearchSales={setSearchSales}
                  searchProduct={searchProduct}
                  setSearchProduct={setSearchProduct}
                  setProductFilter={setProductFilter}
                  searchTeamHandler={searchTeamHandler}
                  setSearchTeamHandler={setSearchTeamHandler}
                  filterStatus={filterStatus}
                  setFilterStatus={setFilterStatus}
                  filterYear={filterYear}
                  setFilterYear={setFilterYear}
                  availableYears={availableYears}
                  selectedIds={selectedIds}
                  bulkDeleting={bulkDeleting}
                  setBulkConfirm={setBulkConfirm}
                  filterCategory={filterCategory}
                  setFilterCategory={setFilterCategory}
                  searchDivisionSales={searchDivisionSales}
                  setSearchDivisionSales={setSearchDivisionSales}
                  selectedCalDay={selectedCalDay}
                  setSelectedCalDay={setSelectedCalDay}
                  productFilter={productFilter}
                />

                {mode === 'kalender' ? <KalenderJadwal /> : <ReminderListBody />}
              </div>

              {!isGuest && mode !== 'kalender' && (
                <div className="hidden xl:block shrink-0">
                  <MiniCalendar
                    reminders={reminders}
                    calendarMonth={calendarMonth}
                    setCalendarMonth={setCalendarMonth}
                    selectedCalDay={calOnlyDay}
                    setSelectedCalDay={setCalOnlyDay}
                  />
                </div>
              )}
            </div>
          </>
        )}

      </div>
    </>
  );
}
