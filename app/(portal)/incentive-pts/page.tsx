'use client';

import { useState, useEffect, useMemo } from 'react';
import { supabase } from '@/lib/supabase/klien';
import { getSession, startSessionWatcher } from '@/lib/auth/sesi';
import {
  IncentiveProjectRow, IncentiveTranche, IncentiveSplit, LateTicketLink, deteksiKandidatGabung, type KandidatGabung, insertSplits,
  validateSplitTotal, type SkemaInsentif, formatRupiah
} from './_components/perhitungan';
import { fetchLateTickets } from './_components/perhitungan';
import { PageHeader, ConfirmDialog, type ConfirmState } from '@/components';
import { Toast } from '@/components/dialog/Toast';
import { ModalKonfirmHapus } from './_components/modal/ModalKonfirmHapus';
import { ModalKonfirmGabung } from './_components/modal/ModalKonfirmGabung';
import { ModalHapusTahapan } from './_components/modal/ModalHapusTahapan';
import { ModalBatalBatch } from './_components/modal/ModalBatalBatch';
import { ModalKonfirmBatch } from './_components/modal/ModalKonfirmBatch';
import { ModalHasilGenerateMassal } from './_components/modal/ModalHasilGenerateMassal';
import { ModalKonfirmGenerateMassal } from './_components/modal/ModalKonfirmGenerateMassal';
import { ModalGenerateTranche } from './_components/modal/ModalGenerateTranche';

void insertSplits; void validateSplitTotal;

import { bisaKonfig, bisaInput, type CurrentUser, type TabKey } from './_components/aturan-halaman';
import { ModalDetailProyekInsentif } from './_components/modal/ModalDetailProyekInsentif';
import { ModalNominalProyek } from './_components/modal/ModalNominalProyek';
import { usePengaturanInsentif } from './_components/hooks/usePengaturanInsentif';
import { useGabungHapusProyek } from './_components/hooks/useGabungHapusProyek';
import { useMuatInsentif } from './_components/hooks/useMuatInsentif';
import { useEksporInsentif } from './_components/hooks/useEksporInsentif';
import { PILIHAN_EKSPOR_AWAL, type PilihanEkspor } from './_components/ekspor/pilihan';
import { useTahapanInsentif } from './_components/hooks/useTahapanInsentif';
import { IsiInsentif } from './_components/IsiInsentif';
import { KonteksInsentif, type NilaiKonteksInsentif } from './_components/KonteksInsentif';
import { LoadingScreen } from '@/components/ui/LoadingScreen';
import { FILTER_KOSONG, type FilterProyek } from './_components/proyek/filter-proyek';
import { useRingkasanInsentif } from './_components/hooks/useRingkasanInsentif';

export default function IncentivePTSPage() {
  const [currentUser, setCurrentUser] = useState<CurrentUser | null>(null);
  const [appReady, setAppReady] = useState(false);
  const [tab, setTab] = useState<TabKey>('projects');
  const [skema, setSkema] = useState<SkemaInsentif | null>(null);

  const [projects, setProjects] = useState<IncentiveProjectRow[]>([]);
  const [tranches, setTranches] = useState<(IncentiveTranche & { project: IncentiveProjectRow })[]>([]);
  const [allSplits, setAllSplits] = useState<IncentiveSplit[]>([]);
  const [allUsers, setAllUsers] = useState<CurrentUser[]>([]);
  const [ptsTeamMappings, setPtsTeamMappings] = useState<{ staff_user_id: string; supervisor_user_id: string }[]>([]);
  const [supportMap, setSupportMap] = useState<Map<string, Set<string>>>(new Map());
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState<{ type: 'success' | 'error'; msg: string } | null>(null);

  const [filterYear, setFilterYear] = useState<number>(new Date().getFullYear());
  const [searchProject, setSearchProject] = useState('');
  const [brandEditFor, setBrandEditFor] = useState<string | null>(null);

  const [batchProcessing, setBatchProcessing] = useState(false);
  const [batchConfirm, setBatchConfirm] = useState(false);
  const [batchYear, setBatchYear] = useState<number>(new Date().getFullYear());

  const [detailProject, setDetailProject] = useState<IncentiveProjectRow | null>(null);
  const [detailSplits, setDetailSplits] = useState<IncentiveSplit[]>([]);
  const [detailTranches, setDetailTranches] = useState<IncentiveTranche[]>([]);
  const [detailSupports, setDetailSupports] = useState<
    { tahunKe: number; dari: string | null; sampai: string | null; orang: { user_id: string; user_name: string }[] }[]
  >([]);

  const [nominalProject, setNominalProject] = useState<IncentiveProjectRow | null>(null);
  const [nominalValue, setNominalValue] = useState('');
  const [nominalBast, setNominalBast] = useState('');
  const [savingNominal, setSavingNominal] = useState(false);

  const [showGenerateModal, setShowGenerateModal] = useState(false);
  const [generateProject, setGenerateProject] = useState<IncentiveProjectRow | null>(null);

  const [filterProyek, setFilterProyek] = useState<FilterProyek>(FILTER_KOSONG);
  const [bulkGenerateConfirm, setBulkGenerateConfirm] = useState<IncentiveProjectRow[] | null>(null);
  const [bulkGenerating, setBulkGenerating] = useState(false);
  const [bulkGenerateResult, setBulkGenerateResult] =
    useState<{ tahun: string; berhasil: string[]; gagal: { nama: string; alasan: string }[]; dilewati: string[] } | null>(null);
  const [pilihanEkspor, setPilihanEkspor] = useState<PilihanEkspor>(PILIHAN_EKSPOR_AWAL);

  const [batalBatch, setBatalBatch] = useState<number | null>(null);
  const [ketikBatalBatch, setKetikBatalBatch] = useState('');
  const [hapusTahapan, setHapusTahapan] = useState<IncentiveProjectRow | null>(null);
  const [ketikHapusTahapan, setKetikHapusTahapan] = useState('');
  const [membatalkan, setMembatalkan] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [markingPaid, setMarkingPaid] = useState<string | null>(null);
  const [confirmState, setConfirmState] = useState<ConfirmState | null>(null);

  const [exporting, setExporting] = useState(false);
  const [exportingSaya, setExportingSaya] = useState(false);
  const [lateTickets, setLateTickets] = useState<LateTicketLink[]>([]);

  const notify = (type: 'success' | 'error', msg: string) => { setToast({ type, msg }); setTimeout(() => setToast(null), 4000); };

  useEffect(() => {
    const u = getSession<CurrentUser>();
    if (!u) { const target = window.top !== window ? window.top : window; if (target) target.location.href = '/dashboard'; return; }
    setCurrentUser(u);
    supabase.from('users').select('incentive_akses, allow_incentive_input, incentive_brand_scope').eq('username', u.username as string).single()
      .then(({ data }) => {
        if (data) setCurrentUser(prev => prev ? { ...prev, incentive_akses: data.incentive_akses, allow_incentive_input: data.allow_incentive_input ?? false, incentive_brand_scope: data.incentive_brand_scope } : prev);
      });
    loadAll().then(() => setAppReady(true));
    const cleanup = startSessionWatcher();
    return cleanup;
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const { loadAll, openProjectDetail } = useMuatInsentif({
    allUsers, setAllSplits, setAllUsers, setDetailProject, setDetailSplits, setDetailSupports, setDetailTranches, setLateTickets,
    setLoading, setProjects, setPtsTeamMappings, setSkema, setSupportMap, setTranches, skema,
  });

  const bolehHapus = bisaKonfig(currentUser);

  const kandidatGabung = useMemo(() => deteksiKandidatGabung(projects), [projects]);
  const [konfirmGabung, setKonfirmGabung] = useState<KandidatGabung | null>(null);
  const [menggabung, setMenggabung] = useState(false);

  const {
    jalankanGabung, pilihHapus, setPilihHapus, konfirmHapus, setKonfirmHapus, menghapus, togglePilih, mintaKonfirmasiHapus,
    jalankanHapus,
  } = useGabungHapusProyek({ currentUser, konfirmGabung, loadAll, notify, setKonfirmGabung, setMenggabung });
  const {
    filteredProjects, pieProyek, labelTahun, bastYearsProjects, trancheById, mySplitsInYear, myTotalInsentif,
    myPaidInsentif, myPendingInsentif, myProjectCount, hal, uniqueYears, tahunAktif, filteredTranches, totalPool,
    pendingNominal, pendingTranche,
  } = useRingkasanInsentif({ currentUser, allUsers, allSplits, supportMap, tranches, projects, searchProject, filterProyek, filterYear });

  const {
    handleSaveNominal,
    handleGenerateTranches,
    kandidatBulkGenerate,
    jalankanBulkGenerate,
    handleBatchProcess,
    jalankanBatalBatch,
    jalankanHapusTahapan,
  } = useTahapanInsentif({
    batalBatch, batchYear, bulkGenerateConfirm, currentUser, filteredProjects, generateProject, labelTahun, hapusTahapan, loadAll,
    nominalBast, nominalProject, nominalValue, notify, setBatalBatch, setBatchConfirm, setBatchProcessing, setBulkGenerateConfirm,
    setBulkGenerateResult, setBulkGenerating, setGenerateProject, setGenerating, setHapusTahapan, setKetikBatalBatch,
    setKetikHapusTahapan, setMembatalkan, setNominalBast, setNominalProject, setNominalValue, setSavingNominal,
    setShowGenerateModal, skema, tranches,
  });

  const { handleExportSummary, handleExportInsentifSaya, handleExportBatch, calonEkspor } = useEksporInsentif({
    allUsers, currentUser, labelTahun, mySplitsInYear, notify, projects, setExporting, setExportingSaya, pilihanEkspor,
    tahunAktif, trancheById, tranches,
  });

  const {
    konfirmasiMarkPaid,
    cariUser,
    setCariUser,
    handleSetBrandScope,
    handleSetAkses,
    handleSetProjectBrand,
  } = usePengaturanInsentif({ currentUser, detailProject, loadAll, notify, openProjectDetail, setAllUsers, setConfirmState, setMarkingPaid, setProjects });

  if (!appReady) return <LoadingScreen message="Memuat Incentive PTS…" />;

  const muatUlangLampiran = async () => {
    const r = await fetchLateTickets();
    if (!r.error) setLateTickets(r.data);
  };

  const thCls = 'px-3 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider border border-gray-200';

  const konteksInsentif: NilaiKonteksInsentif = {
    sesi: { allUsers, currentUser, loading, notify, tab, tahunAktif, thCls },
    izin: { bolehHapus },
    saya: { exportingSaya, handleExportInsentifSaya, myPaidInsentif, myPendingInsentif, myProjectCount, mySplitsInYear, myTotalInsentif },
    proyek: { bastYearsProjects, brandEditFor, filterProyek, filteredProjects, labelTahun, pieProyek, setFilterProyek, hal, kandidatBulkGenerate, kandidatGabung, pilihHapus, searchProject, setBrandEditFor,
      setBulkGenerateConfirm, setKonfirmGabung, setPilihHapus, setSearchProject, togglePilih },
    tahapan: { allSplits, filteredTranches, konfirmasiMarkPaid, lateTickets, markingPaid, muatUlangLampiran, setBatalBatch, setBatchConfirm, setBatchYear, setFilterYear, setKetikBatalBatch, skema, totalPool,
      tranches, uniqueYears },
    akses: { cariUser, handleSetAkses, handleSetBrandScope, setCariUser, muatUlang: loadAll },
    ekspor: { exporting, handleExportBatch, handleExportSummary, calonEkspor, pilihanEkspor, setPilihanEkspor },
    aksi: { handleSetProjectBrand, mintaKonfirmasiHapus, openProjectDetail, setGenerateProject, setHapusTahapan, setKetikHapusTahapan, setNominalBast, setNominalProject,
      setNominalValue, setShowGenerateModal },
  };
  return (
    <div className="h-screen overflow-hidden flex flex-col" style={{ fontFamily: "'Inter', sans-serif", background: 'var(--latar-halaman)', backgroundSize: 'cover', backgroundPosition: 'center', backgroundAttachment: 'fixed' }}>

      <Toast notif={toast} />

      <PageHeader icon="💰" title="Incentive PTS" subtitle="Insentif tim PTS per proyek & tranche pembayaran">
          <div className="hidden sm:flex items-center gap-4 text-right">
            <div><p className="text-[11px] text-gray-500 uppercase font-bold tracking-wider">Total Pool</p><p className="text-sm font-black text-emerald-700">{formatRupiah(totalPool)}</p></div>
            <div><p className="text-[11px] text-gray-500 uppercase font-bold tracking-wider">Projects</p><p className="text-sm font-black text-rose-600">{projects.length}</p></div>
            <div><p className="text-[11px] text-gray-500 uppercase font-bold tracking-wider">Pending Nominal</p><p className="text-sm font-black text-amber-700">{pendingNominal}</p></div>
            <div><p className="text-[11px] text-gray-500 uppercase font-bold tracking-wider">Pending Tranche</p><p className="text-sm font-black text-rose-600">{pendingTranche}</p></div>
          </div>
      </PageHeader>

      <div className="shrink-0 z-40"
        style={{ background: 'rgba(255,255,255,0.95)', backdropFilter: 'blur(12px)', WebkitBackdropFilter: 'blur(12px)', borderBottom: '1px solid rgba(99,102,241,0.12)' }}>
        <div className="w-full px-4 flex gap-1 overflow-x-auto">
          {([
            { id: 'projects', label: '📋 Projects',            show: true },
            { id: 'tranches', label: '📅 Tranche Schedule',    show: bisaInput(currentUser) },
            { id: 'late',     label: '🕐 Late Ticket Queue',   show: bisaInput(currentUser) },
            { id: 'skema',    label: '🧮 Skema Pembagian',    show: bisaKonfig(currentUser) },
            { id: 'settings', label: '⚙️ Pengaturan Akses',   show: bisaKonfig(currentUser) },
          ] as { id: TabKey; label: string; show: boolean }[])
            .filter(t => t.show)
            .map(t => (
              <button key={t.id} onClick={() => setTab(t.id)}
                className={`px-4 py-3 text-sm font-semibold whitespace-nowrap border-b-2 transition-all ${tab === t.id ? 'border-rose-500 text-rose-600' : 'border-transparent text-gray-500 hover:text-gray-700'}`}>
                {t.label}
              </button>
            ))}
        </div>
      </div>

      <KonteksInsentif.Provider value={konteksInsentif}>

        <IsiInsentif />

      </KonteksInsentif.Provider>

      <ModalNominalProyek
        handleSaveNominal={handleSaveNominal} nominalBast={nominalBast} nominalProject={nominalProject}
        nominalValue={nominalValue} savingNominal={savingNominal} setNominalBast={setNominalBast}
        setNominalProject={setNominalProject} setNominalValue={setNominalValue} skema={skema}
      />

      <ModalDetailProyekInsentif
        allUsers={allUsers} currentUser={currentUser} detailProject={detailProject} detailSplits={detailSplits}
        detailSupports={detailSupports} detailTranches={detailTranches} konfirmasiMarkPaid={konfirmasiMarkPaid}
        markingPaid={markingPaid} ptsTeamMappings={ptsTeamMappings} setDetailProject={setDetailProject} skema={skema}
      />

      <ModalGenerateTranche
        generateProject={generateProject} generating={generating} handleGenerateTranches={handleGenerateTranches}
        setGenerateProject={setGenerateProject} setShowGenerateModal={setShowGenerateModal}
        showGenerateModal={showGenerateModal} skema={skema}
      />

      <ModalKonfirmGenerateMassal
        bulkGenerateConfirm={bulkGenerateConfirm} bulkGenerating={bulkGenerating} labelTahun={labelTahun}
        jalankanBulkGenerate={jalankanBulkGenerate} setBulkGenerateConfirm={setBulkGenerateConfirm}
      />

      <ModalHasilGenerateMassal
        bulkGenerateResult={bulkGenerateResult} setBulkGenerateResult={setBulkGenerateResult}
      />

      <ModalKonfirmBatch
        batchConfirm={batchConfirm} batchProcessing={batchProcessing} batchYear={batchYear}
        handleBatchProcess={handleBatchProcess} setBatchConfirm={setBatchConfirm} tranches={tranches}
      />

      <ModalBatalBatch
        batalBatch={batalBatch} jalankanBatalBatch={jalankanBatalBatch} ketikBatalBatch={ketikBatalBatch}
        membatalkan={membatalkan} setBatalBatch={setBatalBatch} setKetikBatalBatch={setKetikBatalBatch} tranches={tranches}
      />

      <ModalHapusTahapan
        hapusTahapan={hapusTahapan} jalankanHapusTahapan={jalankanHapusTahapan} ketikHapusTahapan={ketikHapusTahapan}
        membatalkan={membatalkan} setHapusTahapan={setHapusTahapan} setKetikHapusTahapan={setKetikHapusTahapan}
        tranches={tranches}
      />

      <ModalKonfirmGabung
        jalankanGabung={jalankanGabung} konfirmGabung={konfirmGabung} menggabung={menggabung} setKonfirmGabung={setKonfirmGabung}
      />

      <ModalKonfirmHapus
        jalankanHapus={jalankanHapus} konfirmHapus={konfirmHapus} menghapus={menghapus} setKonfirmHapus={setKonfirmHapus}
      />

      <ConfirmDialog state={confirmState} onCancel={() => setConfirmState(null)} />
    </div>
  );
}
