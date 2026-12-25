'use client';
import { tukarPilihanTeks, uraiPilihan } from '@/lib/kuis/pilihan-ganda';

import { Suspense, useState } from 'react';
import { MiniPieChart, PageHeader, StatCard, Paginasi } from '@/components';
import { bisaDicatatKembali, type MovementLog } from './_components/shared';
import { ViewModal } from './_components/ViewModal';
import { AddEditModal } from './_components/AddEditModal';
import { Ikon } from '@/components/ui/Ikon';
import { Toast } from '@/components/dialog/Toast';
import { useUnitMovement } from './_components/useUnitMovement';
import { LoadingScreen } from '@/components/ui/LoadingScreen';
import { KonfirmasiHapusLog } from './_components/KonfirmasiHapusLog';
import { TabelPinjamanTerbuka } from './_components/TabelPinjamanTerbuka';
import { SaringanLog } from './_components/SaringanLog';
import { DaftarLogHp } from './_components/DaftarLogHp';
import { TabelLog } from './_components/TabelLog';

function UnitMovementPageInner() {
  const {
    appReady, isLoggedIn, viewLog, setViewLog, editLog, currentUser, teamMembers, setEditLog,
    fetchLogs, notify, deleteConfirm, setDeleteConfirm, handleDelete, deleting, notif, canAddLog,
    filteredLogs, openLoans, isAdmin, fetchError, bolehEditLog, handleMarkReturned, statusPieData, filterStatus,
    setFilterStatus, ptsPieData, filterPTS, setFilterPTS, eventPieData, filterEvent, setFilterEvent, loading,
    searchQuery, setSearchQuery, daftarEvent, filterYear, setFilterYear, availableYears, exportToExcel, hal,
    logs,
  } = useUnitMovement();
  const [kembaliLog, setKembaliLog] = useState<MovementLog | null>(null);
  const tombolKembali = (log: MovementLog) => canAddLog && bolehEditLog(log) && bisaDicatatKembali(log) ? (
    <button type="button" onClick={() => setKembaliLog(log)} title="Catat barang kembali (buat log Masuk & tutup pinjaman)" aria-label="Catat barang kembali"
      className="h-7 px-2 rounded-lg flex items-center gap-1 text-[11px] font-bold text-emerald-800 bg-emerald-50 border border-emerald-200 hover:bg-emerald-100 transition-colors whitespace-nowrap">
      <Ikon nama="📥" ukuran="1em" className="inline-block align-[-0.12em]" />Kembali
    </button>
  ) : null;

  if (!appReady) return <LoadingScreen message="Memuat Unit Movement Log…" />;

  if (!isLoggedIn) return (
    <div className="min-h-screen flex items-center justify-center" style={{background: 'var(--latar-halaman)',backgroundSize:'cover'}}>
      <div className="bg-white rounded-kartu shadow-modal p-8 text-center max-w-sm w-full mx-4">
        <div className="text-4xl mb-3"><Ikon nama="🔒" ukuran="1em" className="inline-block align-[-0.12em]" /></div>
        <h2 className="font-black text-gray-800 text-lg">Sesi Tidak Ditemukan</h2>
        <p className="text-gray-500 text-sm mt-2 mb-5">Silakan login terlebih dahulu melalui halaman utama.</p>
        <button onClick={()=>{ const t=window.top!==window?window.top:window; if(t) t.location.href='/dashboard'; }}
          className="tombol-utama w-full py-3 rounded-kontrol text-sm font-bold">
          Kembali ke Dashboard
        </button>
      </div>
    </div>
  );

  return (
    <div className="h-screen overflow-hidden flex flex-col bg-cover bg-center bg-fixed" style={{background: 'var(--latar-halaman)'}}>

      {viewLog&&<ViewModal log={viewLog} onClose={()=>setViewLog(null)}/>}
      {editLog!==undefined&&<AddEditModal log={editLog} currentUser={currentUser!} teamMembers={teamMembers}
        onClose={()=>setEditLog(undefined)}
        onSave={()=>{setEditLog(undefined);fetchLogs();notify('success',editLog?'Log diperbarui.':'Log ditambahkan.');}}/>}
      {kembaliLog&&<AddEditModal kembaliDari={kembaliLog} currentUser={currentUser!} teamMembers={teamMembers}
        onClose={()=>setKembaliLog(null)}
        onSave={()=>{setKembaliLog(null);fetchLogs();notify('success','Barang dicatat kembali & pinjaman ditutup.');}}/>}
      {deleteConfirm&&(
      <KonfirmasiHapusLog
        deleteConfirm={deleteConfirm} setDeleteConfirm={setDeleteConfirm} handleDelete={handleDelete}
        deleting={deleting}
      />
      )}

      <Toast notif={notif} />

      <PageHeader icon="🚚" title="Unit Movement Log" subtitle="PTS IVP - Equipment Tracking">
        {canAddLog&&(
          <button onClick={()=>setEditLog(null)}
            className="tombol-utama flex items-center gap-2 px-4 py-2 rounded-kontrol text-sm font-bold transition-all hover:opacity-90">
            <svg aria-hidden="true" focusable="false" className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 4v16m8-8H4"/></svg>
            Tambah Log
          </button>
        )}
      </PageHeader>

      <div className="flex-1 overflow-y-auto mx-auto px-3 sm:px-6 py-4 sm:py-6 space-y-4 sm:space-y-6 w-full">

        <div className="grid grid-cols-2 md:grid-cols-3 gap-2 sm:gap-3 [&>*:last-child:nth-child(odd)]:col-span-2 md:[&>*:last-child:nth-child(odd)]:col-span-1 animate-slide-up anim-d80">
          {[
            { label:'Total Log',     value:filteredLogs.length, sub:'Semua catatan', accent:'#4f46e5' },
            { label:'Barang Masuk',  value:filteredLogs.filter(l=>l.status_barang==='Masuk').length,  sub:'Diterima', accent:'#047857' },
            { label:'Barang Keluar', value:filteredLogs.filter(l=>l.status_barang==='Keluar').length, sub:'Dikirim',  accent:'#b91c1c' },
          ].map((card, i) => <StatCard key={i} {...card} />)}
        </div>

        {openLoans.length > 0 && (
          <TabelPinjamanTerbuka
            openLoans={openLoans} isAdmin={isAdmin} fetchError={fetchError} fetchLogs={fetchLogs}
            setViewLog={setViewLog} bolehEditLog={bolehEditLog} setEditLog={setEditLog} tombolKembali={tombolKembali}
            currentUser={currentUser} handleMarkReturned={handleMarkReturned}
          />
        )}

        <div className="grid grid-cols-2 md:grid-cols-3 gap-1.5 sm:gap-4 animate-zoom-in anim-d160">
          <MiniPieChart data={statusPieData} title="Status Barang" icon="📦"
            activeFilter={uraiPilihan(filterStatus, 'All')}
            onSliceClick={l=>setFilterStatus(p=>tukarPilihanTeks(p, l, 'All'))}/>
          <MiniPieChart data={ptsPieData} title="Anggota PTS" icon="👤"
            activeFilter={uraiPilihan(filterPTS, 'All')}
            onSliceClick={l=>setFilterPTS(p=>tukarPilihanTeks(p, l, 'All'))}/>
          <MiniPieChart data={eventPieData} title="Event" icon="🎯"
            activeFilter={uraiPilihan(filterEvent, 'All')}
            onSliceClick={l=>setFilterEvent(p=>tukarPilihanTeks(p, l, 'All'))}/>
        </div>

        <div className="rounded-2xl overflow-hidden animate-slide-up anim-d320" style={{background:'rgba(255,255,255,0.97)',border:'1px solid rgba(200,200,200,0.6)',backdropFilter:'blur(12px)'}}>
          <SaringanLog
            loading={loading} filteredLogs={filteredLogs} searchQuery={searchQuery} setSearchQuery={setSearchQuery}
            filterStatus={filterStatus} setFilterStatus={setFilterStatus} filterEvent={filterEvent}
            setFilterEvent={setFilterEvent} daftarEvent={daftarEvent} filterPTS={filterPTS}
            setFilterPTS={setFilterPTS} teamMembers={teamMembers} filterYear={filterYear}
            setFilterYear={setFilterYear} availableYears={availableYears} fetchLogs={fetchLogs}
            exportToExcel={exportToExcel}
          />

          <DaftarLogHp
            filteredLogs={filteredLogs} filterStatus={filterStatus} filterEvent={filterEvent} filterPTS={filterPTS}
            filterYear={filterYear} setFilterStatus={setFilterStatus} setFilterEvent={setFilterEvent}
            setFilterPTS={setFilterPTS} setFilterYear={setFilterYear} hal={hal} setViewLog={setViewLog}
            bolehEditLog={bolehEditLog} setEditLog={setEditLog} tombolKembali={tombolKembali} isAdmin={isAdmin}
            setDeleteConfirm={setDeleteConfirm}
          />

          <TabelLog
            fetchError={fetchError} fetchLogs={fetchLogs} loading={loading} filteredLogs={filteredLogs} hal={hal}
            setViewLog={setViewLog} bolehEditLog={bolehEditLog} setEditLog={setEditLog} tombolKembali={tombolKembali}
            isAdmin={isAdmin} setDeleteConfirm={setDeleteConfirm}
          />

          <div className="flex items-center justify-between px-6 py-3 border-t border-gray-100" style={{background:'rgba(255,255,255,0.97)'}}>
            <span className="text-[11px] text-gray-500">{filteredLogs.length} log ditemukan</span>
            <span className="text-[11px] text-gray-500">dari {logs.length} log keseluruhan</span>
          </div>
          <Paginasi {...hal} satuan="log" />
        </div>

      </div>
    </div>
  );
}

export default function UnitMovementPage() {
  return (
    <Suspense>
      <UnitMovementPageInner />
    </Suspense>
  );
}
