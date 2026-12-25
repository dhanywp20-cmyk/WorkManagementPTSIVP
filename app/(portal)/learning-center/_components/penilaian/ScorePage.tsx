'use client';

import { useState, useEffect } from 'react';
import { supabase, User, SearchInput } from '../shared';
import { DonutChart } from '@/components';
import { UserAnswerReview } from './UserAnswerReview';
import { AktivitasTerbaru } from './AktivitasTerbaru';
import { RekapNilai } from './RekapNilai';
import { SectionHeader } from './SectionHeader';
import { ambilPeringkatSaya, type HasilPeringkat } from '@/lib/kuis/peringkat';
import { isSalesGuest } from '@/lib/pengguna/wewenang';
import { Ikon, IkonTeks } from '@/components/ui/Ikon';
import { PapanPeringkat } from './PapanPeringkat';

const AKSEN_KELUARGA: Record<string, string> = {
  emerald: '#059669', amber: '#d97706', rose: '#e11d48', yellow: '#ca8a04', indigo: '#4f46e5',
  slate: '#64748b', blue: '#2563eb', violet: '#7c3aed', red: '#dc2626', green: '#16a34a', sky: '#0284c7',
};
function aksenDariGradien(kelas: string): string {
  const m = kelas.match(/from-([a-z]+)-/);
  return (m && AKSEN_KELUARGA[m[1]]) || '#4f46e5';
}

export function ScorePage({ user }: { user: User }) {
  const [attempts, setAttempts]       = useState<any[]>([]);
  const [peringkat, setPeringkat]     = useState<HasilPeringkat | null>(null);
  const [viewingAttempt, setViewingAttempt] = useState<any | null>(null);
  const [search, setSearch]           = useState('');

  useEffect(() => {
    const load = async () => {
      const myRes = await supabase.from('lc_quiz_attempts')
        .select('*, lc_quiz_sessions(session_name, passing_grade, materi_name, question_ids)')
        .eq('user_id', user.id).eq('is_submitted', true)
        .order('submitted_at', { ascending: false });
      setAttempts(myRes.data ?? []);

      setPeringkat(await ambilPeringkatSaya());
    };
    load();
  }, [user.id]);

  const gradedAttempts = attempts.filter((a) => a.grading_status !== 'pending_review');
  const total      = gradedAttempts.length;
  const avg        = total ? gradedAttempts.reduce((s: number, a: any) => s + (a.score ?? 0), 0) / total : 0;
  const passed     = gradedAttempts.filter((a) => a.passed).length;
  const scoreGood  = gradedAttempts.filter((a) => (a.score ?? 0) >= 80).length;
  const scoreMid   = gradedAttempts.filter((a) => (a.score ?? 0) >= 60 && (a.score ?? 0) < 80).length;
  const scoreLow   = gradedAttempts.filter((a) => (a.score ?? 0) < 60).length;
  const passPct    = total > 0 ? Math.round(passed / total * 100) : 0;
  const papan      = peringkat?.papan ?? [];
  const pakaiDivisi = isSalesGuest({ role: user.role });
  const sisiKiri    = pakaiDivisi && total > 0;
  const myRank     = peringkat?.globalRank ?? 0;
  const rankTotal  = peringkat?.globalTotal ?? 0;
  const rankPct    = rankTotal > 0 && myRank > 0
    ? Math.round((rankTotal - myRank + 1) / rankTotal * 100) : 0;

  const filtered = search
    ? attempts.filter(a =>
        (a.lc_quiz_sessions?.session_name ?? '').toLowerCase().includes(search.toLowerCase()) ||
        (a.lc_quiz_sessions?.materi_name ?? '').toLowerCase().includes(search.toLowerCase())
      )
    : attempts;

  if (viewingAttempt) {
    return <UserAnswerReview user={user} onBack={() => setViewingAttempt(null)} isAdminView={false} autoOpenAttemptId={viewingAttempt.id} />;
  }

  const summaryCards = [
    { label: 'Quiz Diikuti',   value: total,          icon: '📝', color: 'from-blue-500/90 to-blue-600/90' },
    { label: 'Rata-rata Skor', value: avg.toFixed(1), icon: '📊',
      color: avg >= 80 ? 'from-emerald-500/90 to-emerald-600/90' : avg >= 60 ? 'from-amber-500/90 to-amber-600/90' : 'from-rose-500/90 to-rose-600/90' },
    { label: 'Total Lulus',    value: passed,          icon: '✅', color: 'from-emerald-500/90 to-emerald-600/90' },
    { label: 'Ranking',
      value: myRank > 0 ? `#${myRank}` : '—', icon: '🏅',
      color: myRank === 1 ? 'from-yellow-400/90 to-amber-500/90' : myRank <= 3 ? 'from-indigo-500/90 to-violet-500/90' : 'from-slate-500/90 to-slate-600/90' },
  ];

  const miniPies = [
    { title: 'Pass Rate', sub: `${passed} lulus · ${total - passed} gagal`, label: `${passPct}%`,
      segments: [{ value: passed, color: '#10b981' }, { value: Math.max(total - passed, 0), color: '#f43f5e' }] },
    { title: 'Avg Score', sub: `dari ${total} quiz`, label: avg.toFixed(0),
      segments: [{ value: avg, color: avg >= 80 ? '#10b981' : avg >= 60 ? '#f59e0b' : '#f43f5e' }, { value: Math.max(100 - avg, 0), color: '#f1f5f9' }] },
    { title: 'Distribusi Nilai', sub: `≥80: ${scoreGood} · 60–79: ${scoreMid} · <60: ${scoreLow}`, label: `${total}`,
      segments: [{ value: scoreGood, color: '#3b82f6' }, { value: scoreMid, color: '#f59e0b' }, { value: scoreLow, color: '#ef4444' }] },
    { title: 'Posisi Top',
      sub: rankTotal > 0 && myRank > 0 ? `#${myRank} dari ${rankTotal} peserta` : 'Belum ada data',
      label: rankPct > 0 ? `${rankPct}%` : '—',
      segments: rankTotal > 0 && myRank > 0
        ? [{ value: rankTotal - myRank + 1, color: '#6366f1' }, { value: myRank - 1, color: '#e0e7ff' }]
        : [{ value: 1, color: '#e0e7ff' }] },
  ];

  const blokRiwayat = (
    <>
      {attempts.length > 0 && <AktivitasTerbaru attempts={attempts} />}
      <RekapNilai daftar={filtered} peringkat={peringkat} sedangMencari={!!search} onReview={setViewingAttempt} />
    </>
  );

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 px-4 sm:px-8 py-3 sm:py-5 border-b border-slate-200 sticky top-0 z-10"
        style={{ background: 'rgba(255,255,255,0.97)', backdropFilter: 'blur(16px)' }}>
        <div>
          <h1 className="text-base sm:text-xl font-bold text-slate-800 tracking-tight">Dashboard Saya</h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">Analitik performa quiz Anda</p>
        </div>
        <SearchInput value={search} onChange={setSearch} placeholder="Cari sesi atau materi..." />
      </div>

      <div className="p-4 sm:p-8 space-y-8">

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-5">
          {summaryCards.map(c => {
            const aksen = aksenDariGradien(c.color);
            return (
              <div key={c.label} className="relative overflow-hidden rounded-xl bg-white border border-slate-200 px-4 py-3.5 sm:px-5 sm:py-4"
                style={{ boxShadow: '0 1px 2px rgba(15,23,42,0.05)' }}>
                <span className="absolute left-0 top-0 bottom-0 w-1" style={{ background: aksen }} />
                <div className="flex items-start justify-between gap-2">
                  <div className="text-xl sm:text-[28px] font-bold tracking-tight text-slate-900 leading-none">{c.value}</div>
                  <span className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0" style={{ background: `${aksen}14`, color: aksen }}>
                    <Ikon nama={c.icon} ukuran={16} />
                  </span>
                </div>
                <div className="text-[12px] sm:text-[13px] font-semibold text-slate-600 mt-1.5">{c.label}</div>
              </div>
            );
          })}
        </div>

        {total > 0 && (
          <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">

            <div>
              <SectionHeader><IkonTeks nama="🥧" />Analytics Saya</SectionHeader>
              <div className="grid grid-cols-2 gap-3">
                {miniPies.map(c => (
                  <div key={c.title} className="bg-white/90 rounded-2xl border border-slate-200 shadow-xs p-4 flex flex-col items-center gap-2.5">
                    <DonutChart segments={c.segments} size={68} strokeWidth={9} label={c.label} />
                    <div className="text-center">
                      <p className="text-xs font-bold text-slate-700">{c.title}</p>
                      <p className="text-[11px] text-slate-500 mt-0.5 leading-relaxed">{c.sub}</p>
                    </div>
                  </div>
                ))}
              </div>
              {sisiKiri && <div className="mt-8 space-y-8">{blokRiwayat}</div>}
            </div>

            <PapanPeringkat
              user={user} pakaiDivisi={pakaiDivisi} myRank={myRank} rankTotal={rankTotal} peringkat={peringkat}
              papan={papan}
            />
          </div>
        )}

        {!sisiKiri && blokRiwayat}

      </div>
    </div>
  );
}
