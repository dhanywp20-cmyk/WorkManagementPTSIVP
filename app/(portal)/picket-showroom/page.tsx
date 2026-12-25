'use client';

import { Suspense } from 'react';
import { bisaLihatSemuaTamu } from '@/lib/piket/akses';
import { DAY_COLOR, toKey } from './_components/shared';
import { MiniPieChart, tukarPilihan, PageHeader, ConfirmDialog, ErrorState, ListEmptyState, Toast } from '@/components';
import { TamuSummaryCards } from './_components/TamuSummaryCards';
import { MiniCalendarPopup } from './_components/MiniCalendarPopup';
import { FillDetailModal } from './_components/FillDetailModal';
import { ScheduleModal } from './_components/ScheduleModal';
import { ViewDetailModal } from './_components/ViewDetailModal';
import { exportToExcel } from './_components/ekspor-excel';
import { DaftarPiketHp } from './_components/DaftarPiketHp';
import { SpandukHariIni } from './_components/SpandukHariIni';
import { LapisanMemuatPiket } from './_components/BilahPiket';
import { usePiketShowroom } from './_components/usePiketShowroom';
import { InlineSpinner } from '@/components/ui/LoadingScreen';
import { BarisPiket } from './_components/BarisPiket';
import { SaringanPiket } from './_components/SaringanPiket';

function PiketShowroomPageInner() {
  const {
    confirmState, setConfirmState, toast, loading, rows, allRows, kegiatanList, summaryMonth,
    exportMonth, MONTH_NAMES, isAdmin, setShowSchedule, currentUser, bolehIsi, summaryYear, setSummaryYear,
    setSummaryMonth, instansiPie, filterInstansi, setFilterInstansi, kgTypePie, filterKegiatan, setFilterKegiatan, produkPie,
    kPieAll, filterKebutuhan, setFilterKebutuhan, divPieAll, filterDivision, setFilterDivision, displayRows, wLabel,
    wLabel2, isCurrWeek, setWeekStart, setShowCalendar, search, filterDay, filterTamu, setSearch,
    setFilterDay, setFilterTamu, daftarKegiatan, fetchError, setFetchError, fetchData, holidays, setViewDetail,
    setFillDetail, handleFillVirtual, handleDeleteRow, toggleHoliday, ptUsers, formatTime, showSchedule, weekStart,
    fillDetail, viewDetail, showCalendar,
  } = usePiketShowroom();

  return(
    <div className="h-screen overflow-hidden flex flex-col relative" style={{background: 'var(--latar-halaman)',backgroundSize:'cover',backgroundPosition:'center',backgroundAttachment:'fixed'}}>
      <ConfirmDialog state={confirmState} onCancel={()=>setConfirmState(null)} />
      <Toast notif={toast} />
      <div className="absolute inset-0 pointer-events-none" style={{background:'rgba(255,255,255,0.08)'}}/>
      {loading&&rows.length===0&&<LapisanMemuatPiket />}

      <div className="relative flex flex-col flex-1 overflow-hidden">
        <PageHeader icon="🏪" title="Piket Showroom" subtitle="IndoVisual Presentama · Jadwal Piket Tim PTS">
          <button onClick={()=>exportToExcel(allRows,kegiatanList)}
            className="tombol-kedua flex items-center gap-1.5 px-4 py-2 rounded-kontrol text-sm font-bold transition-all hover:scale-105">
            <svg aria-hidden="true" focusable="false" className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"/>
            </svg>
            Export Semua
          </button>
          {summaryMonth!==null&&(
            <button onClick={exportMonth} title="Export Excel hanya bulan terpilih"
              className="tombol-kedua flex items-center gap-1.5 px-4 py-2 rounded-kontrol text-sm font-bold transition-all hover:scale-105">
              <svg aria-hidden="true" focusable="false" className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"/>
              </svg>
              Export {MONTH_NAMES[summaryMonth-1]}
            </button>
          )}
          {isAdmin&&(
            <button onClick={()=>setShowSchedule(true)}
              className="tombol-utama flex items-center gap-1.5 px-4 py-2 rounded-kontrol text-sm font-bold transition-all hover:scale-105">
              <svg aria-hidden="true" focusable="false" className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4"/></svg>
              Atur Jadwal
            </button>
          )}
        </PageHeader>

        <div className="flex-1 overflow-y-auto mx-auto w-full px-5 py-5 space-y-4">
          {currentUser&&!bolehIsi&&(
            <p className="text-[12px] text-slate-700 bg-white/90 border border-slate-200 rounded-xl px-3.5 py-2">
              {bisaLihatSemuaTamu(currentUser)
                ? 'Akun ini bisa melihat seluruh catatan piket dan export Excel. Mengisi, menyunting, dan menghapus kegiatan hanya untuk Tim PTS.'
                : 'Akun ini dibatasi: yang tampil jadwal piket, kegiatan internal PTS, dan kunjungan atas nama atau divisi Anda. Export Excel tersedia; mengisi dan menyunting hanya untuk Tim PTS.'}
            </p>
          )}
          <div className="animate-slide-up anim-d80">
            <TamuSummaryCards allRows={allRows} kegiatanList={kegiatanList} selectedYear={summaryYear} selectedMonth={summaryMonth} onYearChange={setSummaryYear} onMonthChange={setSummaryMonth}/>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-5 gap-3 sm:gap-4 animate-zoom-in anim-d160">
            <MiniPieChart data={instansiPie} title="Tamu per Instansi" icon="🏢" activeFilter={filterInstansi} onSliceClick={l=>setFilterInstansi(p=>tukarPilihan(p,l))}/>
            <MiniPieChart data={kgTypePie} title="Jenis Kegiatan" icon="📋" activeFilter={filterKegiatan} onSliceClick={l=>setFilterKegiatan(p=>tukarPilihan(p,l))}/>
            <MiniPieChart data={produkPie} title="Penggunaan Produk" icon="📦" activeFilter={null} onSliceClick={()=>{}}/>
            <MiniPieChart data={kPieAll} title="Kebutuhan Terbanyak" icon="🎯" activeFilter={filterKebutuhan} onSliceClick={l=>setFilterKebutuhan(p=>tukarPilihan(p,l))}/>
            <MiniPieChart data={divPieAll} title="Division Sales" icon="🏷️" activeFilter={filterDivision} onSliceClick={l=>setFilterDivision(p=>tukarPilihan(p,l))}/>
          </div>

          <div className="rounded-2xl overflow-hidden animate-slide-up anim-d320" style={{background:'rgba(255,255,255,0.97)',border:'1px solid rgba(200,200,200,0.6)'}}>
            <SaringanPiket
              displayRows={displayRows} wLabel={wLabel} wLabel2={wLabel2} isCurrWeek={isCurrWeek}
              setWeekStart={setWeekStart} setShowCalendar={setShowCalendar} search={search} filterDay={filterDay}
              filterTamu={filterTamu} filterKebutuhan={filterKebutuhan} filterInstansi={filterInstansi}
              filterDivision={filterDivision} filterKegiatan={filterKegiatan} setSearch={setSearch}
              setFilterDay={setFilterDay} setFilterTamu={setFilterTamu} setFilterKebutuhan={setFilterKebutuhan}
              setFilterInstansi={setFilterInstansi} setFilterDivision={setFilterDivision}
              setFilterKegiatan={setFilterKegiatan} daftarKegiatan={daftarKegiatan}
            />

            <SpandukHariIni displayRows={displayRows} />
            {fetchError?(
              <ErrorState message={fetchError} onRetry={()=>{setFetchError(null);fetchData();}} />
            ):loading?(
              <InlineSpinner label="Memuat jadwal…" />
            ):(
              <>
              <DaftarPiketHp displayRows={displayRows} holidays={holidays} kegiatanList={kegiatanList} isAdmin={isAdmin} bolehIsi={bolehIsi}
                setViewDetail={setViewDetail} setFillDetail={setFillDetail} handleFillVirtual={handleFillVirtual}
                handleDeleteRow={handleDeleteRow} toggleHoliday={toggleHoliday} />

              <div className="hidden md:block overflow-x-auto animate-zoom-in">
                <table className="w-full text-sm border-collapse" style={{minWidth:'1050px'}}>
                  <colgroup>
                    <col style={{width:'3%'}}/><col style={{width:'8%'}}/><col style={{width:'7%'}}/><col style={{width:'15%'}}/><col style={{width:'6%'}}/><col style={{width:'9%'}}/>
                    <col style={{width:'9%'}}/><col style={{width:'7%'}}/><col style={{width:'21%'}}/><col style={{width:'5%'}}/><col style={{width:'116px'}}/>
                  </colgroup>
                  <thead>
                    <tr style={{background:'linear-gradient(135deg,#fff1f2 0%,#ffe4e6 100%)',borderBottom:'2px solid rgba(220,38,38,0.18)'}}>
                      {['No','Tanggal','PIC','Kegiatan','Jam','Produk','Tamu Instansi','Sales','Keterangan','Edit By','Action'].map((h,i)=>(
                        <th key={h} className="px-3 py-3 text-center" style={{borderRight:i<10?'1px solid rgba(220,38,38,0.1)':'none'}}>
                          <span className="text-[11px] font-black uppercase tracking-wider" style={{color:'#9f1239',letterSpacing:'0.08em'}}>{h}</span>
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {displayRows.length===0?(
                      <tr><td colSpan={11} className="p-0">
                        <ListEmptyState
                          adaFilterAktif={rows.length > 0}
                          onReset={() => {
                            setSearch(''); setFilterDay(''); setFilterTamu(false);
                            setFilterKebutuhan([]); setFilterInstansi([]); setFilterDivision([]);
                          }}
                          icon="🏪"
                          judulKosong="Belum ada jadwal piket"
                          deskripsiKosong={isAdmin ? 'Klik "Atur Jadwal" untuk menambahkan jadwal piket.' : undefined}
                        />
                      </td></tr>
                    ):displayRows.map((row,idx)=>{
                      const dc=DAY_COLOR[row.day_of_week];
                      const todayKey=toKey(new Date());
                      const todayRow=row.day_date===todayKey;
                      const rowDateMs=new Date(row.day_date+'T00:00:00').getTime();
                      const todayMs=new Date(todayKey+'T00:00:00').getTime();
                      const diffDays=Math.round((rowDateMs-todayMs)/(1000*60*60*24));
                      const isVirtual=row.id.startsWith('virtual-');
                      const isHoliday=holidays.includes(row.day_date);
                      const rowKg=kegiatanList.filter(k=>k.piket_id===row.id);
                      const kgToShow=rowKg.length>0?rowKg:[null];
                      const countdownBadge=todayRow?null:diffDays===1?{label:'BESOK',color:'#b45309'}:diffDays>1&&diffDays<=9?{label:`${diffDays} hr lagi`,color:'#64748b'}:null;
                      return kgToShow.map((kg,kgIdx)=>(
                        <BarisPiket key={`${row.id}-${kgIdx}`}
                          row={row} kgIdx={kgIdx} kgToShow={kgToShow} todayRow={todayRow} isHoliday={isHoliday}
                          isVirtual={isVirtual} idx={idx} dc={dc} countdownBadge={countdownBadge} kg={kg}
                          ptUsers={ptUsers} formatTime={formatTime} setFilterInstansi={setFilterInstansi}
                          setViewDetail={setViewDetail} bolehIsi={bolehIsi} handleFillVirtual={handleFillVirtual}
                          setFillDetail={setFillDetail} isAdmin={isAdmin} handleDeleteRow={handleDeleteRow}
                          toggleHoliday={toggleHoliday}
                        />
                      ));
                    })}
                  </tbody>
                </table>
                <div className="flex items-center justify-between px-5 py-2.5" style={{borderTop:'1px solid #e5e7eb'}}>
                  <span className="text-[11px] text-gray-500">{displayRows.length} hari kerja ditampilkan</span>
                  <span className="text-[11px] text-gray-500">{rows.length} total · {kegiatanList.filter(k=>displayRows.some(r=>r.id===k.piket_id)).length} kegiatan</span>
                </div>
              </div>
              </>
            )}
          </div>
        </div>
      </div>

      {showSchedule&&isAdmin&&<ScheduleModal weekStart={weekStart} users={ptUsers} currentUser={currentUser} onClose={()=>setShowSchedule(false)} onSaved={fetchData}/>}
      {fillDetail&&<FillDetailModal row={fillDetail} onClose={()=>setFillDetail(null)} onSaved={fetchData} currentUser={currentUser}/>}
      {viewDetail&&<ViewDetailModal row={viewDetail} kegiatanList={kegiatanList} currentUser={currentUser} onClose={()=>setViewDetail(null)} onEdit={bolehIsi?()=>{setViewDetail(null);setFillDetail(viewDetail);}:undefined}/>}
      {showCalendar&&<MiniCalendarPopup allRows={allRows} holidays={holidays} onClose={()=>setShowCalendar(false)}/>}

      <style>{`
        @keyframes scale-in{from{opacity:0;transform:scale(0.92)}to{opacity:1;transform: none;}}
        select option{background:#ffffff;color:#1e293b}
      `}</style>
    </div>
  );
}

export default function PiketShowroomPage() {
  return (
    <Suspense>
      <PiketShowroomPageInner />
    </Suspense>
  );
}
