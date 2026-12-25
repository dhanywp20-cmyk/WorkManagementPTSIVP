'use client';
import {
  ListEmptyState, ErrorState
} from '@/components';
import { TAHUN_TERBARU } from '../shared';
import { useKonteksTicket } from '../KonteksTicket';
import { KartuTiketHp } from './KartuTiketHp';
import { TabelTiket } from './TabelTiket';

export function TicketListBody() {
  const k = useKonteksTicket();
  const { fetchError, setFetchError, fetchData, ticketsLoading, filteredTickets } = k.data;
  const {
    searchProject, setSearchProject, searchSalesName, setSearchSalesName, filterStatus, setFilterStatus, filterYear,
    setFilterYear,
  } = k.filter;

  if (fetchError) return <ErrorState message={fetchError} onRetry={() => { setFetchError(null); fetchData(); }} />;

  if (ticketsLoading) return (
    <div className="space-y-3 py-2 p-4">
      {[...Array(5)].map((_, i) => (
        <div key={i} className="animate-pulse flex gap-3 items-center bg-white/60 rounded-xl p-4 border border-gray-200">
          <div className="flex-1 space-y-2"><div className="h-4 bg-gray-200 rounded-sm w-2/5"></div><div className="h-3 bg-gray-100 rounded-sm w-1/4"></div></div>
          <div className="h-4 bg-gray-200 rounded-sm w-1/6"></div><div className="h-4 bg-gray-200 rounded-sm w-1/5"></div><div className="h-6 bg-gray-200 rounded-full w-20"></div><div className="h-8 bg-gray-200 rounded-lg w-16"></div>
        </div>
      ))}
      <div className="flex items-center justify-center gap-3 py-4 text-gray-500"><div className="animate-spin rounded-full h-5 w-5 border-b-2 border-blue-500"></div><span className="text-sm font-medium">Memuat daftar ticket...</span></div>
    </div>
  );

  if (filteredTickets.length === 0) return (
    <ListEmptyState
      adaFilterAktif={searchProject.trim() !== '' || searchSalesName.trim() !== '' || filterStatus !== 'All' || filterYear !== TAHUN_TERBARU}
      onReset={() => { setSearchProject(''); setSearchSalesName(''); setFilterStatus('All'); setFilterYear('all'); }}
      icon="🎫"
      judulKosong="Belum ada tiket"
      deskripsiKosong="Tiket kendala yang dilaporkan akan muncul di sini."
    />
  );

  return (
    <>
      <KartuTiketHp />

      <TabelTiket />
    </>
  );
}
