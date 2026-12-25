'use client';

import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { getSession, startSessionWatcher } from '@/lib/auth/sesi';
import type { PenggunaPortal as User } from '@/lib/pengguna/tipe';
import {
  Toast, PageHeader, StatCardGrid, EmptyState, ListEmptyState, ErrorState, LoadingScreen, Paginasi, type Notif
} from '@/components';
import { hasFullAccess } from '@/lib/pengguna/wewenang';
import {
  hitungLingkupProject, daftarProject, ambilStatistikMapping, type LingkupProject, type RingkasanProject
} from '@/lib/proyek/ringkasan';
import { ModalMappingCenter } from './_components/ModalMappingCenter';
import { ModalDetailProject } from './_components/ModalDetailProject';
import { THEME, TIPE_CFG, STATUS_PROJECT, fmtTgl, type AktivitasTipe } from './_components/tampilan';
import { IkonTeks } from '@/components/ui/Ikon';
import type { Ekspor } from '@/lib/dokumen/ekspor-tabel';
import { useSaringProject } from './_components/useSaringProject';
import type { FilterTipe } from './_components/useSaringProject';
import { TabelProject } from './_components/TabelProject';
import { SaringanProject } from './_components/SaringanProject';
import { KartuProjectHp } from './_components/KartuProjectHp';

function bolehBukaMenu(u: User): boolean {
  const izin = (u as { allowed_menus?: string[] | null }).allowed_menus;
  return !izin || hasFullAccess(u) || izin.includes('summary-project');
}

const SUB_KARTU: Record<AktivitasTipe, string> = {
  schedule: 'jadwal terhubung', ticket: 'ticket terhubung', design: 'request design terhubung', review: 'form review',
};

export default function SummaryProjectPage() {
  const router = useRouter();
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [lingkup, setLingkup] = useState<LingkupProject | null>(null);
  const [daftar, setDaftar] = useState<RingkasanProject[]>([]);
  const [memuat, setMemuat] = useState(true);
  const [galat, setGalat] = useState<string | null>(null);
  const [dimuatPada, setDimuatPada] = useState<Date | null>(null);
  const [dipilihId, setDipilihId] = useState<string | null>(null);
  const [showMapping, setShowMapping] = useState(false);
  const [belumTerpeta, setBelumTerpeta] = useState<number | null>(null);
  const [toast, setToast] = useState<Notif | null>(null);

  const beritahu = useCallback((type: 'success' | 'error', msg: string) => {
    setToast({ type, msg });
    setTimeout(() => setToast(null), 3500);
  }, []);

  const isAdmin = ['admin', 'superadmin'].includes((currentUser?.role ?? '').toLowerCase());

  useEffect(() => {
    const user = getSession<User>();
    if (!user) {
      const target = window.top !== window ? window.top : window;
      if (target) target.location.href = '/dashboard';
      return;
    }
    setCurrentUser(user);
    return startSessionWatcher();
  }, []);

  useEffect(() => {
    if (!currentUser) return;
    hitungLingkupProject(currentUser).then(setLingkup);
  }, [currentUser]);

  const muat = useCallback(async () => {
    if (!lingkup) return;
    setGalat(null);
    try { setDaftar(await daftarProject(lingkup)); setDimuatPada(new Date()); }
    catch (e) {
      console.error('[summary-project] daftarProject:', e);
      setGalat('Daftar project gagal dimuat.');
    }
    finally { setMemuat(false); }
    if (isAdmin) {
      const s = await ambilStatistikMapping();
      setBelumTerpeta(s ? s.belum_terpeta : null);
    }
  }, [lingkup, isAdmin]);

  useEffect(() => { muat(); }, [muat]);

  const dataEkspor = (): Ekspor<RingkasanProject> => ({
    judul: 'Summary Project', menu: 'Summary Project', warna: [THEME.color, THEME.colorLight], baris: tersaring,
    filter: [['Cari', cari], ['Status', filterStatus === 'semua' ? '' : STATUS_PROJECT[filterStatus]], ['Jenis', filterTipe === 'semua' ? '' : TIPE_CFG[filterTipe].pendek]],
    kolom: [
      { judul: 'Kode', ambil: p => p.code }, { judul: 'Project', ambil: p => p.name }, { judul: 'Customer', ambil: p => p.customer },
      { judul: 'Lokasi', ambil: p => p.location }, { judul: 'Sales', ambil: p => [p.sales_name, p.sales_division].filter(Boolean).join(' · ') },
      { judul: 'Status', ambil: p => STATUS_PROJECT[p.status] },
      { judul: 'Schedule', ambil: p => p.schedule_count, angka: true }, { judul: 'Ticket', ambil: p => p.ticket_count, angka: true },
      { judul: 'Design', ambil: p => p.design_count, angka: true }, { judul: 'Review', ambil: p => p.review_count, angka: true },
      { judul: 'Aktivitas terakhir', ambil: p => fmtTgl(p.last_activity) },
    ],
  });
  const {
    cari, setCari, filterStatus, setFilterStatus, filterTipe, setFilterTipe, statistik, tersaring, adaFilterAktif,
    resetFilter, hal,
  } = useSaringProject({ daftar });

  const dipilih = dipilihId ? daftar.find(p => p.project_id === dipilihId) ?? null : null;

  const bukaProject = useCallback((id: string | null) => {
    setDipilihId(id);
    const url = new URL(window.location.href);
    if (id) url.searchParams.set('project', id); else url.searchParams.delete('project');
    window.history.replaceState(window.history.state, '', url.pathname + url.search);
  }, []);
  const [projectDariUrl, setProjectDariUrl] = useState<string | null>(
    () => (typeof window === 'undefined' ? null : new URLSearchParams(window.location.search).get('project')));
  useEffect(() => {
    if (!projectDariUrl || memuat || galat) return;
    if (daftar.some(p => p.project_id === projectDariUrl)) setDipilihId(projectDariUrl);
    else { beritahu('error', 'Project dari tautan tidak ditemukan atau di luar akses akun Anda.'); bukaProject(null); }
    setProjectDariUrl(null);
  }, [projectDariUrl, memuat, galat, daftar, beritahu, bukaProject]);

  if (!currentUser || !lingkup || memuat) return <LoadingScreen message="Memuat Summary Project…" />;

  if (!bolehBukaMenu(currentUser)) {
    return (
      <div className="h-screen flex items-center justify-center p-4" style={{ background: 'var(--latar-halaman)' }}>
        <div className="max-w-md w-full rounded-md bg-white border border-slate-200">
          <EmptyState icon="🔒" title="Menu Summary Project belum diaktifkan untuk akun Anda"
            description="Minta admin menambahkan menu Summary Project di pengaturan akun Anda (Admin Panel › Akun)."
            action={{ label: '← Ke Dashboard', onClick: () => router.push('/dashboard') }} />
        </div>
      </div>
    );
  }

  const pilihTipe = (t: FilterTipe) => setFilterTipe(prev => (prev === t ? 'semua' : t));

  return (
    <div className="h-screen overflow-hidden flex flex-col relative" style={{
      background: 'var(--latar-halaman)',
      backgroundSize: 'cover', backgroundPosition: 'center', backgroundAttachment: 'fixed',
    }}>
      <div className="absolute inset-0 pointer-events-none" style={{ background: 'rgba(255,255,255,0.08)' }} />
      <div className="relative flex flex-col flex-1 overflow-hidden">
        <Toast notif={toast} />

        <PageHeader icon="🗂️" title="Summary Project"
          subtitle="Riwayat Request Schedule · Troubleshooting · Design Project · Form Review per project">
          {isAdmin && (
            <button onClick={() => setShowMapping(true)}
              className="tombol-utama flex items-center gap-1.5 px-4 py-2 rounded-kontrol text-sm font-bold transition-all hover:scale-105 hover:opacity-90">
              <IkonTeks nama="🧭" />Mapping Center
              {!!belumTerpeta && <span className="px-1.5 py-0.5 rounded-full bg-amber-400 text-amber-950 text-[11px]">{belumTerpeta}</span>}
            </button>
          )}
        </PageHeader>

        <main className="flex-1 overflow-y-auto">
          <div className="mx-auto px-4 sm:px-6 py-5 flex flex-col gap-4">

            <StatCardGrid cols={5} items={[
              { label: 'Project', value: statistik.project, sub: filterStatus === 'semua' ? 'semua status' : STATUS_PROJECT[filterStatus], accent: THEME.color,
                onClick: () => setFilterTipe('semua'), active: filterTipe === 'semua' },
              ...(['schedule', 'ticket', 'design', 'review'] as AktivitasTipe[]).map(t => ({
                label: TIPE_CFG[t].pendek, value: statistik[t], sub: filterTipe === t ? `${SUB_KARTU[t]} · klik lagi = semua` : `${SUB_KARTU[t]} · klik untuk saring`,
                accent: TIPE_CFG[t].color, onClick: () => pilihTipe(t), active: filterTipe === t,
              })),
            ]} />

            <SaringanProject
              cari={cari} setCari={setCari} filterStatus={filterStatus} setFilterStatus={setFilterStatus}
              adaFilterAktif={adaFilterAktif} resetFilter={resetFilter} tersaring={tersaring} dataEkspor={dataEkspor}
              daftar={daftar} filterTipe={filterTipe} setFilterTipe={setFilterTipe} dimuatPada={dimuatPada}
            />

            {galat ? (
              <div className="rounded-md bg-white border border-red-200">
                <ErrorState message={galat} onRetry={() => { setMemuat(true); void muat(); }} />
              </div>
            ) : tersaring.length === 0 ? (
              <div className="rounded-md bg-white/95 border border-slate-200">
                <ListEmptyState adaFilterAktif={adaFilterAktif && daftar.length > 0} onReset={resetFilter} icon="🗂️"
                  judulKosong="Belum ada project yang bisa Anda lihat"
                  deskripsiKosong={isAdmin
                    ? 'Project terbentuk dari Request Schedule, Ticket, dan Design Project. Hubungkan record yang belum terpeta lewat Mapping Center.'
                    : 'Yang tampil hanya project dengan Sales / divisi Anda. Project terbentuk setelah jadwal, ticket, atau request design Anda dihubungkan admin.'} />
              </div>
            ) : (
              <div className="rounded-md overflow-hidden bg-white border border-slate-200">

                <KartuProjectHp hal={hal} bukaProject={bukaProject} />

                <TabelProject hal={hal} bukaProject={bukaProject} />

                <Paginasi {...hal} satuan="project" />
              </div>
            )}
          </div>
        </main>
      </div>

      {dipilih && (
        <ModalDetailProject key={dipilih.project_id}
          project={dipilih} lingkup={lingkup} isAdmin={isAdmin}
          currentUserName={currentUser.full_name}
          onTutup={() => bukaProject(null)} onBerubah={muat} beritahu={beritahu} />
      )}
      {showMapping && (
        <ModalMappingCenter
          currentUserName={currentUser.full_name}
          onTutup={() => setShowMapping(false)}
          onBerubah={muat}
        />
      )}
    </div>
  );
}
