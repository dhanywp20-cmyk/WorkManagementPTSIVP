'use client';
import { ModalPortal } from '@/components';
import { ModePenyelesaianPanel } from './ModePenyelesaianPanel';
import { Reminder, INCENTIVE_TRIGGER_CATEGORIES, cleanRequestNotes } from '../shared';
import { Ikon, IkonTeks } from '@/components/ui/Ikon';
import { useKonteksJadwal } from '../KonteksJadwal';
import { SeksiPelaksanaan } from './SeksiPelaksanaan';
import { RiwayatJadwal } from '../daftar/RiwayatJadwal';
import { EditJadwalCepat } from './EditJadwalCepat';
import { KepalaDetailJadwal } from './KepalaDetailJadwal';
import { AksiDetailJadwal } from './AksiDetailJadwal';
import { InfoJadwal } from './InfoJadwal';
import { InfoProject } from './InfoProject';
import { FotoPenyelesaian } from './FotoPenyelesaian';

export function ReminderDetailPopup({ detailReminder }: { detailReminder: Reminder }) {
  const k = useKonteksJadwal();
  const { isAdmin, currentUser } = k.sesi;
  const { isMyReviewStage, bolehEditReminder } = k.izin;
  const { guestUsers } = k.data;
  const { setDetailReminder } = k.aksi;
  const {
    showModeModal, setShowModeModal, pendingStatus, setPendingStatus, statusPhoto, setStatusPhoto, statusPhotoPreview,
    setStatusPhotoPreview, showRiwayat, setShowRiwayat, statusPhotoRef, handleConfirmStatusUpdate, updatingStatus,
    modePenyelesaian, setModePenyelesaian, installerName, setInstallerName, installerUserId, setInstallerUserId,
    daftarCabang, installerDaerah, setInstallerDaerah, bastDate, setBastDate, displayType, setDisplayType,
    requiresMiddleware, setRequiresMiddleware, requiresControllerAuto, setRequiresControllerAuto, controllerBrand,
    setControllerBrand, setPendingPhotoUrl, savingMode, handleModeConfirm, modeEditSaja, bukaEditDetailPelaksanaan,
  } = k.detail;

  return (
    <ModalPortal>
    <div role="dialog" aria-modal="true" className="fixed inset-0 flex justify-center z-1000 p-4" style={{ background: 'rgba(0,0,0,0.55)', backdropFilter: 'blur(4px)' }}
      onClick={e => { if (e.target === e.currentTarget) { setDetailReminder(null); setShowModeModal(false); setPendingStatus(null); setStatusPhoto(null); setStatusPhotoPreview(null); } }}>
      <div className="flex gap-3 w-full justify-center min-h-0"
        style={{ maxWidth: showModeModal ? '1140px' : showRiwayat ? '1060px' : '672px', transition: 'max-width 0.25s ease' }}>
      <div className="bg-white rounded-kartu shadow-modal w-full flex-1 min-w-0 overflow-hidden flex flex-col"
        style={{ height: '100%' }}>
        <KepalaDetailJadwal detailReminder={detailReminder} />

        <div className="p-5 space-y-4 overflow-y-auto flex-1 min-h-0">
          {(isAdmin || currentUser?.role === 'team' || isMyReviewStage(detailReminder)) && (
            <AksiDetailJadwal detailReminder={detailReminder} />
          )}

          {detailReminder.status === 'cancelled' && detailReminder.rejection_reason && (
            <div className="rounded-xl p-3 flex items-start gap-2" style={{ background: 'rgba(220,38,38,0.08)', border: '1px solid rgba(220,38,38,0.25)' }}>
              <span className="text-base shrink-0"><Ikon nama="❌" ukuran="1em" className="inline-block align-[-0.12em]" /></span>
              <div>
                <p className="text-xs font-bold text-red-700">Request Ditolak</p>
                <p className="text-xs text-red-600 mt-0.5">{detailReminder.rejection_reason}</p>
              </div>
            </div>
          )}

          <InfoJadwal detailReminder={detailReminder} />

          <InfoProject detailReminder={detailReminder} />

          {cleanRequestNotes(detailReminder.notes) && (
            <div className="rounded-xl p-4" style={{ background: 'rgba(245,158,11,0.10)', border: '1px solid rgba(245,158,11,0.25)' }}>
              <p className="text-[11px] font-bold tracking-widest uppercase mb-1" style={{ color: '#f59e0b' }}><IkonTeks nama="📝" />Catatan</p>
              <p className="text-slate-700 text-sm leading-relaxed whitespace-pre-line">{cleanRequestNotes(detailReminder.notes)}</p>
            </div>
          )}

          <SeksiPelaksanaan detailReminder={detailReminder} />

          {(INCENTIVE_TRIGGER_CATEGORIES as readonly string[]).includes(detailReminder.category)
            && detailReminder.status === 'done'
            && !detailReminder.mode_penyelesaian
            && (isAdmin || currentUser?.role === 'team') && (
            <div className="rounded-xl p-4" style={{ background: 'rgba(245,158,11,0.08)', border: '1.5px solid rgba(245,158,11,0.35)' }}>
              <div className="flex items-start gap-2 mb-3">
                <span className="text-lg"><Ikon nama="⚠" ukuran="1em" className="inline-block align-[-0.12em]" /></span>
                <div>
                  <p className="text-xs font-bold uppercase tracking-wide text-amber-700">Detail Pelaksanaan Belum Diisi</p>
                  <p className="text-[11px] text-amber-700/80 mt-1 leading-relaxed">
                    Jadwal ini sudah Completed tapi mode Onsite/Remote, tanggal BAST, dan tipe display-nya belum tercatat.
                    Di Incentive PTS akan terbaca sebagai &quot;Mode belum diset&quot;. Lengkapi di sini; statusnya tidak berubah.
                  </p>
                </div>
              </div>
              <button onClick={() => bukaEditDetailPelaksanaan(detailReminder)}
                className="tombol-utama w-full py-2.5 rounded-kontrol text-xs font-bold">
                <IkonTeks nama="➕" />Isi Detail Pelaksanaan
              </button>
            </div>
          )}

          {(isAdmin || currentUser?.role === 'team') && !detailReminder.assigned_to && detailReminder.notes?.includes('[REQUEST SALES]') && detailReminder.status !== 'done' && (
            <div className="rounded-xl px-4 py-3 flex items-center gap-2 mb-1" style={{ background: 'rgba(148,163,184,0.1)', border: '1.5px solid rgba(148,163,184,0.3)' }}>
              <span className="text-lg"><Ikon nama="🔒" ukuran="1em" className="inline-block align-[-0.12em]" /></span>
              <div>
                <p className="text-xs font-bold text-slate-600">Belum bisa update status</p>
                <p className="text-[11px] text-slate-500">Menunggu approval & assignment selesai (Sales Internal → Manager → Supervisor → Team).</p>
              </div>
            </div>
          )}
          <EditJadwalCepat
            bolehEditReminder={bolehEditReminder} detailReminder={detailReminder} pendingStatus={pendingStatus}
            setPendingStatus={setPendingStatus} setStatusPhoto={setStatusPhoto} setStatusPhotoPreview={setStatusPhotoPreview}
            setShowModeModal={setShowModeModal} setPendingPhotoUrl={setPendingPhotoUrl}
            setModePenyelesaian={setModePenyelesaian} setInstallerName={setInstallerName}
            setInstallerUserId={setInstallerUserId} setInstallerDaerah={setInstallerDaerah}
            setBastDate={setBastDate} setDisplayType={setDisplayType} setRequiresMiddleware={setRequiresMiddleware}
            setRequiresControllerAuto={setRequiresControllerAuto} setControllerBrand={setControllerBrand}
            showModeModal={showModeModal}
            statusPhotoRef={statusPhotoRef} statusPhotoPreview={statusPhotoPreview} statusPhoto={statusPhoto}
            handleConfirmStatusUpdate={handleConfirmStatusUpdate} updatingStatus={updatingStatus}
          />

          {detailReminder.status === 'done' && detailReminder.completion_photo_url && (
            <FotoPenyelesaian detailReminder={detailReminder} />
          )}

        </div>
      </div>

      <RiwayatJadwal showRiwayat={showRiwayat} showModeModal={showModeModal} detailReminder={detailReminder} setShowRiwayat={setShowRiwayat} guestUsers={guestUsers} />

      {showModeModal && (
        <ModePenyelesaianPanel
          modePenyelesaian={modePenyelesaian} setModePenyelesaian={setModePenyelesaian}
          bastDate={bastDate} setBastDate={setBastDate}
          displayType={displayType} setDisplayType={setDisplayType}
          requiresControllerAuto={requiresControllerAuto} setRequiresControllerAuto={setRequiresControllerAuto}
          controllerBrand={controllerBrand} setControllerBrand={setControllerBrand}
          requiresMiddleware={requiresMiddleware} setRequiresMiddleware={setRequiresMiddleware}
          installerName={installerName} setInstallerName={setInstallerName}
          installerUserId={installerUserId} setInstallerUserId={setInstallerUserId}
          daftarCabang={daftarCabang}
          installerDaerah={installerDaerah} setInstallerDaerah={setInstallerDaerah}
          savingMode={savingMode}
          handleModeConfirm={handleModeConfirm}
          modeEditSaja={modeEditSaja}
          setShowModeModal={setShowModeModal} setPendingStatus={setPendingStatus}
          setStatusPhoto={setStatusPhoto} setStatusPhotoPreview={setStatusPhotoPreview}
          setPendingPhotoUrl={setPendingPhotoUrl}
        />
      )}
      </div>
    </div>
    </ModalPortal>
  );
}
