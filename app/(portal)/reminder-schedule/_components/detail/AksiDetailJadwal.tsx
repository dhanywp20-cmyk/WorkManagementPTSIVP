'use client';

import { TombolSetujui, TombolTolak, TombolTugaskan } from '@/components';
import { IkonTeks, Ikon } from '@/components/ui/Ikon';
import { saudaraBatch } from '../daftar/olah-data';
import { REVIEW_TRIGGER_CATEGORIES, Reminder } from '../shared';
import { unduhIcsJadwal } from '../data/ics-jadwal';
import { useKonteksJadwal } from '../KonteksJadwal';
import { hasFullAccess } from '@/lib/pengguna/wewenang';

export function AksiDetailJadwal({ detailReminder }: { detailReminder: Reminder }) {
  const k = useKonteksJadwal();
  const { isAdmin, isManager, currentUser } = k.sesi;
  const { canInternalApprove, canApproveAssign, bolehEditReminder } = k.izin;
  const { reminders } = k.data;
  const {
    setInternalApproveTarget, handleInternalReject, setApproveTarget, setApproveBatchSiblings, setApproveAssignTo,
    setApproveDate, setApproveTime, handleAdminReject, openSupervisorAssign, setRescheduleTarget, resendingFormReview,
    handleResendFormReview, sendingWA, handleSendWA, openEdit,
  } = k.aksi;
  const bolehLewatiReview = isAdmin || hasFullAccess(currentUser as never);
  return (
    <div className="flex gap-2 flex-wrap sticky top-0 z-20 bg-white/95 backdrop-blur-xs -mx-5 px-5 py-2.5 border-b border-gray-100">
      {canInternalApprove(detailReminder) && (
        <>
          <TombolSetujui ukuran="kecil" onClick={() => setInternalApproveTarget(detailReminder)}>Setujui &amp; Teruskan ke Admin</TombolSetujui>
          <TombolTolak ukuran="kecil" onClick={() => handleInternalReject(detailReminder)} />
        </>
      )}
      {canApproveAssign && !detailReminder.assigned_to && detailReminder.notes?.includes('[REQUEST SALES]') && (detailReminder.routing_status !== 'internal_review' || bolehLewatiReview) && (
        <>
          <TombolSetujui ukuran="kecil" onClick={() => {
            setApproveTarget(detailReminder);
            setApproveBatchSiblings(saudaraBatch(detailReminder, reminders));
            setApproveAssignTo('');
            setApproveDate(detailReminder.due_date);
            setApproveTime(detailReminder.due_time);
          }}>Setujui &amp; Tugaskan</TombolSetujui>
          <TombolTolak ukuran="kecil" onClick={() => handleAdminReject(detailReminder)} />
        </>
      )}
      {currentUser?.id === detailReminder.assigned_supervisor_id && detailReminder.routing_status === 'supervisor_assign' && (
        <TombolTugaskan ukuran="kecil" onClick={() => openSupervisorAssign(detailReminder, reminders)}>Tugaskan Tim</TombolTugaskan>
      )}
      {bolehEditReminder(detailReminder) && detailReminder.status !== 'done' && (
        <button onClick={() => { setRescheduleTarget(detailReminder); }}
          className="tombol-kedua flex items-center gap-1.5 px-3 py-2 rounded-kontrol text-xs font-bold"><IkonTeks nama="📅" />Re-Schedule</button>
      )}
      {bolehEditReminder(detailReminder) && detailReminder.status === 'done' && detailReminder.sales_name?.trim() && (REVIEW_TRIGGER_CATEGORIES as readonly string[]).includes(detailReminder.category) && (
        <button onClick={() => handleResendFormReview(detailReminder)} disabled={resendingFormReview}
          className="tombol-kedua flex items-center gap-1.5 px-3 py-2 rounded-kontrol text-xs font-bold">
          {resendingFormReview ? <div className="w-3.5 h-3.5 border-2 border-slate-300 border-t-slate-700 rounded-full animate-spin" /> : '⭐'} Kirim Ulang Review</button>
      )}
      {(isAdmin || isManager) && (
        <button onClick={() => handleSendWA(detailReminder)} disabled={sendingWA === detailReminder.id}
          className="tombol-kedua flex items-center gap-1.5 px-3 py-2 rounded-kontrol text-xs font-bold">
          {sendingWA === detailReminder.id ? <div className="w-3.5 h-3.5 border-2 border-slate-300 border-t-slate-700 rounded-full animate-spin" /> : '💬'} Kirim WA</button>
      )}
      {detailReminder.status !== 'cancelled' && detailReminder.due_date && (
        <button title="Tambah ke kalender (.ics)" aria-label="Tambah ke kalender"
          onClick={() => unduhIcsJadwal([detailReminder], detailReminder.project_name || 'jadwal')}
          className="flex items-center justify-center w-9 h-9 rounded-lg text-sm border border-slate-200 bg-white text-slate-700 transition-all hover:bg-slate-50">
          <Ikon nama="🗓" ukuran={16} />
        </button>
      )}
      {bolehEditReminder(detailReminder) && (
        <button onClick={() => openEdit(detailReminder)}
          className="tombol-utama flex items-center gap-1.5 px-3 py-2 rounded-kontrol text-xs font-bold"><IkonTeks nama="✏" />Edit</button>
      )}
    </div>
  );
}
