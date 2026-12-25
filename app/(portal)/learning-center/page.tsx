'use client';

import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase/klien';
import { getSession, setSession } from '@/lib/auth/sesi';
import { hasFullAccess } from '@/lib/pengguna/wewenang';
import { isPimpinan } from '@/lib/pengguna/pimpinan';
import { User, AdminView, TeamView } from './_components/shared';
import { AdminDashboard } from './_components/analitik/AdminDashboard';
import { MateriPage } from './_components/materi/MateriPage';
import { QuestionsPage } from './_components/soal/QuestionsPage';
import { SessionsPage } from './_components/sesi/SessionsPage';
import { TeamPage } from './_components/analitik/TeamPage';
import { ReportPage } from './_components/analitik/ReportPage';
import { AnalyticsPage } from './_components/analitik/AnalyticsPage';
import { MyQuizPage } from './_components/kuis/MyQuizPage';
import { HistoryPage } from './_components/penilaian/HistoryPage';
import { ScorePage } from './_components/penilaian/ScorePage';
import { KelasEksternalPage } from './_components/kelas-eksternal/KelasEksternalPage';
import { Ikon } from '@/components/ui/Ikon';
import { NETRAL } from '@/lib/tampilan/token';
import { LoadingScreen, InlineSpinner } from '@/components/ui/LoadingScreen';

export default function LearningCenterPage() {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadUser = async () => {
      const parsed = getSession<User>();
      if (!parsed) { setLoading(false); return; }
      try {
        const { data } = await supabase.from('users').select('id,full_name,username,role,jabatan,sales_division,phone_number,allowed_menus,team_type,access_level').eq('id', parsed.id).single();
        const user = data ? { ...data, pimpinan: (parsed as { pimpinan?: unknown }).pimpinan === true } : parsed;
        setCurrentUser(user);
        if (data) setSession(user);
      } catch {
        setCurrentUser(parsed);
      }
      setLoading(false);
    };
    loadUser();
  }, []);

  if (loading) return <LoadingScreen message="Memuat Learning Center…" />;

  if (!currentUser) {
    return (
      <div className="flex h-screen items-center justify-center"
        style={{ background: 'var(--latar-halaman)', backgroundSize: 'cover', backgroundPosition: 'center' }}>
        <div className="text-center px-10 py-8 rounded-3xl"
          style={{ background: 'rgba(255,255,255,0.95)', backdropFilter: 'blur(20px)', boxShadow: '0 8px 40px rgba(0,0,0,0.18)' }}>
          <div className="text-4xl mb-3"><Ikon nama="🔒" ukuran="1em" className="inline-block align-[-0.12em]" /></div>
          <p className="text-slate-500 font-medium">Silakan login terlebih dahulu.</p>
        </div>
      </div>
    );
  }

  return <LearningCenter currentUser={currentUser} />;
}

function LearningCenter({ currentUser }: { currentUser: User }) {
  const hanyaLihat = isPimpinan(currentUser);
  const isAdmin = hasFullAccess(currentUser) || hanyaLihat;
  const [adminView, setAdminView] = useState<AdminView>('dashboard');
  const [teamView, setTeamView] = useState<TeamView>('score');
  const [loading, setLoading] = useState(false);
  const [contentKey, setContentKey] = useState(0);
  const [reportSessionId, setReportSessionId] = useState<string | null>(null);

  const changeAdminView = (v: AdminView) => {
    if (v === adminView) return;
    setLoading(true);
    setTimeout(() => {
      setAdminView(v);
      setLoading(false);
      setContentKey(k => k + 1);
    }, 160);
  };

  const viewSessionResults = (sessionId: string) => {
    setReportSessionId(sessionId);
    changeAdminView('report');
  };

  const changeTeamView = (v: TeamView) => {
    if (v === teamView) return;
    setLoading(true);
    setTimeout(() => {
      setTeamView(v);
      setLoading(false);
      setContentKey(k => k + 1);
    }, 160);
  };

  const LoadingView = () => (
    <div style={{ height: 'calc(var(--tinggi-isi, 100vh) - 110px)' }}>
      <InlineSpinner label="Memuat…" className="h-full" />
    </div>
  );

  return (
    <div
      className="flex flex-col h-screen overflow-hidden font-sans"
      style={{
        background: 'var(--latar-halaman)',
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        backgroundAttachment: 'fixed',
      }}
    >
      <div className="relative flex flex-col flex-1 overflow-hidden">
        {isAdmin
          ? <AdminTopNav view={adminView} onChange={changeAdminView} />
          : <TeamTopNav view={teamView} onChange={changeTeamView} />}

        <div className="flex-1 overflow-y-auto" {...(hanyaLihat ? { 'data-hanya-lihat': '' } : {})}>
          {loading ? LoadingView() : (
            <div key={contentKey} className="lc-page-enter">
              {isAdmin ? (
                <>
                  {adminView === 'dashboard'  && <AdminDashboard user={currentUser} />}
                  {adminView === 'materi'     && <MateriPage user={currentUser} isAdmin={true} readOnly={hanyaLihat} />}
                  {adminView === 'questions'  && <QuestionsPage user={currentUser} />}
                  {adminView === 'sessions'   && <SessionsPage user={currentUser} onViewResults={viewSessionResults} />}
                  {adminView === 'eksternal'  && <KelasEksternalPage />}
                  {adminView === 'team'       && <TeamPage />}
                  {adminView === 'report'     && <ReportPage currentUser={currentUser} initialSessionId={reportSessionId} onSessionConsumed={() => setReportSessionId(null)} />}
                  {adminView === 'analytics'  && <AnalyticsPage />}
                </>
              ) : (
                <>
                  {teamView === 'my-quiz'  && <MyQuizPage user={currentUser} />}
                  {teamView === 'materi'   && <MateriPage user={currentUser} isAdmin={false} />}
                  {teamView === 'history'  && <HistoryPage user={currentUser} />}
                  {teamView === 'score'    && <ScorePage user={currentUser} />}
                </>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

const GAYA_KEPALA_LC = { background: NETRAL.permukaan, borderBottom: `1px solid ${NETRAL.garis}`, boxShadow: 'inset 0 2px 0 var(--merek-utama)' };
const GAYA_TAB_AKTIF = {
  color: 'var(--kc-aksen-2, var(--merek-utama))', borderColor: 'var(--kc-aksen, var(--merek-utama))', background: 'var(--kc-aksen-lembut, var(--merek-utama-tembus))',
};
const KELAS_TAB = 'flex items-center gap-1.5 px-3 sm:px-4 py-2.5 text-xs sm:text-sm rounded-t-lg border-b-2 transition-all whitespace-nowrap shrink-0';
const KELAS_TAB_PASIF = 'font-medium text-slate-500 border-transparent hover:text-slate-700 hover:bg-slate-50';
const KELAS_REFRESH = 'ml-1 mb-1 w-8 h-8 rounded-lg flex items-center justify-center text-slate-500 hover:text-slate-700 hover:bg-slate-50 transition-all border border-transparent hover:border-slate-200 shrink-0';

function JudulLC() {
  return (
    <div className="px-4 sm:px-6 pt-2.5 sm:pt-3.5 pb-0">
      <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
        <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl flex items-center justify-center shrink-0"
          style={{ background: 'var(--merek-utama-tembus)', color: 'var(--merek-utama)', border: '1px solid var(--merek-utama-tembus)' }}><Ikon nama="🎓" ukuran={18} /></div>
        <div>
          <h1 className="text-[15px] sm:text-base sm:leading-6 font-bold tracking-tight leading-tight" style={{ color: NETRAL.tinta }}>Learning Center</h1>
          <p className="text-[11.5px] sm:text-[11px] leading-snug font-medium mt-0.5 sm:mt-0" style={{ color: NETRAL.tinta2 }}>Materi, quiz &amp; perkembangan belajar tim</p>
        </div>
      </div>
    </div>
  );
}

function NavLC<T extends string>({ items, view, onChange }: { items: { key: T; icon: string; label: string }[]; view: T; onChange: (v: T) => void }) {
  return (
    <div style={GAYA_KEPALA_LC} className="kepala-modul shrink-0 sticky top-0 z-50 animate-slide-down anim-d0">
      <JudulLC />
      <div className="relative">
        <nav role="tablist" aria-label="Bagian Learning Center" className="flex items-end gap-1 px-4 pt-2 overflow-x-auto">
          {items.map(i => (
            <button key={i.key} type="button" role="tab" aria-selected={view === i.key} onClick={() => onChange(i.key)}
              style={view === i.key ? GAYA_TAB_AKTIF : undefined} className={`${KELAS_TAB} ${view === i.key ? 'font-semibold' : KELAS_TAB_PASIF}`}>
              <Ikon nama={i.icon} ukuran={14} />{i.label}
            </button>
          ))}
          <button aria-label="Refresh halaman" onClick={() => window.location.reload()} title="Refresh halaman" className={KELAS_REFRESH}>
            <svg aria-hidden="true" focusable="false" className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
            </svg>
          </button>
        </nav>
        <div aria-hidden="true" className="sm:hidden pointer-events-none absolute right-0 top-0 bottom-0 w-6"
          style={{ background: 'linear-gradient(to right, transparent, var(--permukaan))' }} />
      </div>
    </div>
  );
}

const MENU_ADMIN: { key: AdminView; icon: string; label: string }[] = [
  { key: 'dashboard', icon: '📊', label: 'Dashboard' },
  { key: 'materi', icon: '📚', label: 'Materi' },
  { key: 'questions', icon: '🧩', label: 'Bank Soal' },
  { key: 'sessions', icon: '🎯', label: 'Sesi Quiz' },
  { key: 'eksternal', icon: '🌐', label: 'Kelas Eksternal' },
  { key: 'team', icon: '👥', label: 'Team' },
  { key: 'report', icon: '📋', label: 'Laporan' },
  { key: 'analytics', icon: '📈', label: 'Analytics' },
];

const MENU_TEAM: { key: TeamView; icon: string; label: string }[] = [
  { key: 'score', icon: '🏆', label: 'Nilai Saya' },
  { key: 'my-quiz', icon: '📝', label: 'My Quiz' },
  { key: 'materi', icon: '📚', label: 'Materi' },
  { key: 'history', icon: '🕐', label: 'Riwayat' },
];

function AdminTopNav({ view, onChange }: { view: AdminView; onChange: (v: AdminView) => void }) {
  return <NavLC items={MENU_ADMIN} view={view} onChange={onChange} />;
}

function TeamTopNav({ view, onChange }: { view: TeamView; onChange: (v: TeamView) => void }) {
  return <NavLC items={MENU_TEAM} view={view} onChange={onChange} />;
}
