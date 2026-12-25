'use client';
import { User, fmtDate, BtnView, GradingStatusBadge } from '../shared';
import { Ikon, IkonTeks } from '@/components/ui/Ikon';
import { useUlasanJawaban } from './useUlasanJawaban';
import { DetailJawaban } from './DetailJawaban';

export function UserAnswerReview({ user, onBack, isAdminView, autoOpenAttemptId }: {
  user: User; onBack: () => void; isAdminView: boolean;
  autoOpenAttemptId?: string | null;
}) {
  const {
    selectedAttempt, setSelectedAttempt, bolehAturModel, questions, daftarModel, setelanPenilai, gantiModel, galatModel,
    setSetelanPenilai, loadingDetail, getAnswerFor, bolehNilai, aiGradingIds, aiFeedback, aiScores, manualScores,
    aiError, setManualScores, runAiGrading, menilaiBorongan, savingGrade, nilaiBorongan, answerDetails, handleSaveManualGrade,
    dialog, setDialog, attempts, handleViewDetail,
  } = useUlasanJawaban({ isAdminView, user, autoOpenAttemptId });

  if (selectedAttempt) {
    return (
      <DetailJawaban
        user={user} selectedAttempt={selectedAttempt} setSelectedAttempt={setSelectedAttempt}
        bolehAturModel={bolehAturModel} questions={questions} daftarModel={daftarModel}
        setelanPenilai={setelanPenilai} gantiModel={gantiModel} galatModel={galatModel}
        setSetelanPenilai={setSetelanPenilai} loadingDetail={loadingDetail} getAnswerFor={getAnswerFor}
        bolehNilai={bolehNilai} aiGradingIds={aiGradingIds} aiFeedback={aiFeedback} aiScores={aiScores}
        manualScores={manualScores} aiError={aiError} setManualScores={setManualScores} runAiGrading={runAiGrading}
        menilaiBorongan={menilaiBorongan} savingGrade={savingGrade} nilaiBorongan={nilaiBorongan}
        answerDetails={answerDetails} handleSaveManualGrade={handleSaveManualGrade} dialog={dialog}
        setDialog={setDialog}
      />
    );
  }

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 px-4 sm:px-8 py-3 sm:py-5 border-b border-slate-200 sticky top-0 z-10"
        style={{ background: '#ffffff' }}>
        <div>
          <h1 className="text-base sm:text-xl font-bold text-slate-800 tracking-tight">{isAdminView ? `👁️ Jawaban - ${user.full_name}` : '📋 Lihat Jawaban Saya'}</h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">Pilih quiz untuk melihat detail jawaban</p>
        </div>
        <button onClick={onBack} className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-sm font-semibold rounded-xl transition-all flex items-center gap-2">← Kembali</button>
      </div>
      <div className="p-4 sm:p-8 space-y-4">
        {attempts.length === 0 && (
          <div className="flex justify-center py-16">
            <div className="text-center px-10 py-8 rounded-2xl"
              style={{ background: 'rgba(255,255,255,0.96)', backdropFilter: 'blur(12px)', boxShadow: '0 4px 24px rgba(0,0,0,0.10)' }}>
              <div className="text-5xl mb-3"><Ikon nama="📋" ukuran="1em" className="inline-block align-[-0.12em]" /></div>
              <p className="font-semibold text-slate-700">Belum ada quiz yang diselesaikan</p>
              <p className="text-sm mt-1 text-slate-500">Anggota ini belum mengerjakan quiz apapun</p>
            </div>
          </div>
        )}
        {attempts.map(a => (
          <div key={a.id} className="rounded-2xl border border-slate-200 shadow-xs p-5 flex items-center gap-5"
            style={{ background: '#ffffff' }}>
            <div className={`w-14 h-14 rounded-2xl flex items-center justify-center text-lg font-black text-white shrink-0 ${
              a.grading_status === 'pending_review' ? 'bg-linear-to-br from-amber-400 to-amber-600'
                : a.passed ? 'bg-linear-to-br from-emerald-400 to-emerald-600' : 'bg-linear-to-br from-rose-400 to-rose-600'}`}>
              {a.grading_status === 'pending_review' ? '⏳' : (a.score?.toFixed(0) ?? '—')}
            </div>
            <div className="flex-1 min-w-0">
              <h4 className="font-bold text-slate-800">{a.lc_quiz_sessions?.session_name ?? '-'}</h4>
              <p className="text-sm text-slate-500">{a.lc_quiz_sessions?.materi_name ?? '-'}</p>
              <div className="flex gap-3 mt-1 text-xs text-slate-500">
                {a.grading_status === 'pending_review'
                  ? <span><Ikon nama="📝" ukuran="1em" className="inline-block align-[-0.12em]" /> {a.total_questions} soal essay dikirim</span>
                  : <span><Ikon nama="✅" ukuran="1em" className="inline-block align-[-0.12em]" /> {a.total_correct}/{a.total_questions} benar</span>}
                <span><IkonTeks nama="🎯" />Passing: {a.lc_quiz_sessions?.passing_grade ?? 70}%</span>
                {a.time_taken_sec && <span><Ikon nama="⏱" ukuran="1em" className="inline-block align-[-0.12em]" /> {Math.floor(a.time_taken_sec/60)}m {a.time_taken_sec%60}s</span>}
                <span><Ikon nama="📅" ukuran="1em" className="inline-block align-[-0.12em]" /> {a.submitted_at ? fmtDate(a.submitted_at) : ''}</span>
              </div>
            </div>
            <div className="flex items-center gap-3 shrink-0">
              <GradingStatusBadge attempt={a} />
              <BtnView onClick={() => handleViewDetail(a)}>Detail Jawaban</BtnView>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
