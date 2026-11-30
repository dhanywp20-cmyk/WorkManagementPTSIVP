'use client';
import { User, DIFF_COLOR, fmtDate, BtnView, GradingStatusBadge, AppDialog } from './shared';
import { simpanPengaturanPenilai } from '@/lib/ai-pengaturan';
import { Ikon, IkonTeks } from '@/components/shared/Ikon';
import { GambarSoal } from '@/components/shared/GambarSoal';
import { useUlasanJawaban } from './useUlasanJawaban';
import { InlineSpinner } from '@/components/shared/LoadingScreen';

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
      <div>
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 px-4 sm:px-8 py-3 sm:py-5 border-b border-slate-200 sticky top-0 z-10"
          style={{ background: '#ffffff' }}>
          <div>
            <h1 className="text-base sm:text-xl font-bold text-slate-800 tracking-tight"><IkonTeks nama="📋" />Review Jawaban — {user.full_name}</h1>
            <p className="text-xs sm:text-sm text-slate-500 mt-0.5">{selectedAttempt.lc_quiz_sessions?.session_name}</p>
          </div>
          <button onClick={() => setSelectedAttempt(null)}
            className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-sm font-semibold rounded-xl transition-all flex items-center gap-2">← Kembali</button>
        </div>

        {bolehAturModel && questions.some(q => q.question_type === 'essay') && (
          <div className="flex items-center gap-2 flex-wrap px-4 sm:px-8 py-2 border-b sticky top-[64px] sm:top-[84px] z-10"
            style={{ background: '#faf7ff', borderColor: '#ede9fe' }}>
            <span className="text-[11px] font-extrabold uppercase tracking-wider text-violet-600 whitespace-nowrap">
              Penilai AI
            </span>

            {daftarModel.length > 0 ? (
              <select value={setelanPenilai.model} onChange={e => gantiModel(e.target.value)}
                aria-label="Model AI penilai"
                className="text-xs font-semibold text-indigo-800 bg-white border border-violet-200 rounded-lg px-2 py-1.5 max-w-[260px] outline-hidden focus:border-violet-400">
                {!daftarModel.some(m => m.id === setelanPenilai.model) && (
                  <option value={setelanPenilai.model}>{setelanPenilai.model} — tidak ada di daftar</option>
                )}
                {daftarModel.map(m => <option key={m.id} value={m.id}>{m.id}</option>)}
              </select>
            ) : galatModel ? (
              <>
                <input defaultValue={setelanPenilai.model}
                  onBlur={e => gantiModel(e.target.value)}
                  aria-label="Nama model AI penilai"
                  className="text-xs font-semibold text-indigo-800 bg-white border border-amber-300 rounded-lg px-2 py-1.5 w-[220px] outline-hidden focus:border-violet-400" />
                <span className="text-[11px] text-amber-700 max-w-[380px] leading-snug">
                  Daftar model tidak bisa dibaca ({galatModel}) — ketik nama modelnya.
                </span>
              </>
            ) : (
              <span className="text-[11px] text-violet-400">memuat daftar model…</span>
            )}

            <label className="flex items-center gap-1.5 cursor-pointer ml-1">
              <input type="checkbox" checked={setelanPenilai.otomatis}
                onChange={async e => {
                  const baru = { ...setelanPenilai, otomatis: e.target.checked };
                  setSetelanPenilai(baru);
                  await simpanPengaturanPenilai(baru);
                }}
                className="w-3.5 h-3.5 rounded-sm accent-violet-600" />
              <span className="text-[11px] font-semibold text-violet-700 whitespace-nowrap">Nilai otomatis</span>
            </label>

            <span className="flex-1 min-w-[4px]" />
            <span className="text-[11px] text-violet-400 whitespace-nowrap">
              tersimpan sebagai bawaan
            </span>
          </div>
        )}

        <div className="p-4 sm:p-8">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4 mb-8">
            {[
              {
                label: 'Skor',
                value: selectedAttempt.grading_status === 'pending_review' ? '⏳' : (selectedAttempt.score?.toFixed(0) ?? '—'),
                color: selectedAttempt.grading_status === 'pending_review' ? 'from-amber-500 to-amber-600'
                  : (selectedAttempt.score ?? 0) >= (selectedAttempt.lc_quiz_sessions?.passing_grade ?? 70) ? 'from-emerald-500 to-emerald-600'
                  : 'from-rose-500 to-rose-600',
              },
              { label: 'Benar', value: `${selectedAttempt.total_correct}/${selectedAttempt.total_questions}`, color: 'from-blue-500 to-blue-600' },
              {
                label: 'Status',
                value: selectedAttempt.grading_status === 'pending_review' ? 'MENUNGGU' : (selectedAttempt.passed ? 'LULUS' : 'TIDAK LULUS'),
                color: selectedAttempt.grading_status === 'pending_review' ? 'from-amber-500 to-amber-600'
                  : selectedAttempt.passed ? 'from-emerald-500 to-emerald-600' : 'from-rose-500 to-rose-600',
              },
              { label: 'Waktu', value: selectedAttempt.time_taken_sec ? `${Math.floor(selectedAttempt.time_taken_sec/60)}m ${selectedAttempt.time_taken_sec%60}s` : '—', color: 'from-indigo-500 to-indigo-600' },
            ].map(c => (
              <div key={c.label} className={`bg-linear-to-br ${c.color} rounded-2xl p-4 text-white shadow-lg text-center`}>
                <div className="text-xl sm:text-2xl font-black">{c.value}</div>
                <div className="text-white/80 text-xs font-medium mt-1">{c.label}</div>
              </div>
            ))}
          </div>
          {loadingDetail ? (
            <InlineSpinner label="Memuat detail jawaban…" className="py-10" />
          ) : (
            <div className="space-y-4">
              {questions.map((q, idx) => {
                const ans = getAnswerFor(q.id);
                if (q.question_type === 'essay') {
                  return (
                    <div key={q.id} className="rounded-2xl border-2 border-indigo-200 bg-indigo-50 p-5 shadow-xs">
                      <div className="flex items-start gap-3 mb-3">
                        <span className="w-7 h-7 rounded-lg flex items-center justify-center text-xs font-black shrink-0 text-white bg-indigo-500"><Ikon nama="📝" ukuran="1em" className="inline-block align-[-0.12em]" /></span>
                        <div className="flex-1">
                          <p className="text-xs font-bold text-slate-500 mb-1">Soal {idx+1} · Essay · <span className={`${DIFF_COLOR[q.difficulty].split(' ')[1]}`}>{q.difficulty}</span></p>
                          <p className="text-sm font-semibold text-slate-800 leading-relaxed">{q.question}</p>
                        <GambarSoal url={q.gambar_url} tinggi="max-h-48" className="mx-0! mt-2 border border-slate-200" />
                        </div>
                      </div>
                      <div className="ml-2 sm:ml-10 space-y-3">
                        <div className="bg-white rounded-xl border border-slate-200 p-3">
                          <p className="text-[11px] font-bold text-slate-500 uppercase tracking-widest mb-1">Jawaban Peserta</p>
                          {ans?.answer_thumb_url ? (
                            <a href={ans.answer_image_url ?? ans.answer_thumb_url}
                              target="_blank" rel="noopener noreferrer"
                              className="inline-block group" title="Klik untuk membuka gambar ukuran penuh">
                              <img src={ans.answer_thumb_url} alt="Jawaban bergambar peserta"
                                loading="lazy"
                                className="w-40 h-40 object-cover rounded-lg border border-slate-200 group-hover:border-slate-400 transition-all" />
                              <span className="block text-[11px] font-semibold text-slate-500 group-hover:text-slate-700 mt-1">
                                <IkonTeks nama="🔍" />Buka ukuran penuh
                              </span>
                            </a>
                          ) : (
                            <p className="text-sm text-slate-700 whitespace-pre-wrap leading-relaxed">{ans?.essay_text?.trim() || <span className="italic text-slate-500">Tidak dijawab</span>}</p>
                          )}
                        </div>
                        {q.model_answer && (
                          <div className="bg-emerald-50 rounded-xl border border-emerald-200 p-3">
                            <p className="text-[11px] font-bold text-emerald-700 uppercase tracking-widest mb-1">Kunci Referensi (untuk admin)</p>
                            <p className="text-sm text-emerald-800 whitespace-pre-wrap leading-relaxed">{q.model_answer}</p>
                          </div>
                        )}
                        {bolehNilai ? (
                          <div className="space-y-2">
                            {aiGradingIds.has(q.id) && (
                              <div className="flex items-center gap-2 text-xs font-semibold text-violet-600">
                                <span className="w-3.5 h-3.5 border-2 border-violet-300 border-t-violet-600 rounded-full animate-spin" />
                                <IkonTeks nama="🤖" />AI sedang menilai...
                              </div>
                            )}
                            {aiFeedback[q.id] && (
                              <div className="bg-violet-50 rounded-xl border border-violet-200 p-3">
                                <div className="flex items-center justify-between gap-2 mb-1">
                                  <p className="text-[11px] font-bold text-violet-500 uppercase tracking-widest"><IkonTeks nama="🤖" />Saran AI — jawaban peserta vs kunci referensi</p>
                                  {aiScores[q.id] !== undefined && (
                                    <span className="text-[11px] font-black text-violet-700 bg-violet-100 border border-violet-300 rounded-full px-2 py-0.5 whitespace-nowrap">
                                      AI: {aiScores[q.id]}
                                    </span>
                                  )}
                                </div>
                                <p className="text-xs text-violet-800 leading-relaxed">{aiFeedback[q.id]}</p>
                                {aiScores[q.id] !== undefined && manualScores[q.id] !== undefined
                                  && manualScores[q.id] !== '' && Number(manualScores[q.id]) !== aiScores[q.id] && (
                                  <p className="text-[11px] font-semibold text-amber-700 mt-1.5">
                                    <IkonTeks nama="✏" />Dikoreksi admin: {aiScores[q.id]} → {manualScores[q.id]}
                                  </p>
                                )}
                              </div>
                            )}
                            {aiError[q.id] && (
                              <p className="text-xs text-rose-500 italic"><Ikon nama="⚠" ukuran="1em" className="inline-block align-[-0.12em]" /> {aiError[q.id]} — isi nilai manual di bawah.</p>
                            )}
                            {!ans?.essay_text?.trim() && !ans?.answer_thumb_url && (
                              <p className="text-xs text-slate-500 italic">
                                <IkonTeks nama="🤖" />Penilaian AI dilewati — peserta tidak menuliskan jawaban untuk soal ini. Isi nilai manual bila perlu.
                              </p>
                            )}
                            {ans?.answer_thumb_url && (
                              <p className="text-xs text-slate-500 italic">
                                <IkonTeks nama="🖐" />Jawaban berupa gambar — dinilai manual. Buka gambarnya di atas, lalu isi nilai di bawah.
                              </p>
                            )}
                            <div className="flex items-center gap-3">
                              <label className="text-xs font-bold text-slate-600">Nilai (0-100):</label>
                              <input aria-label="Nilai (0-100):" type="number" min={0} max={100}
                                value={manualScores[q.id] ?? ''}
                                onChange={e => setManualScores(p => ({ ...p, [q.id]: e.target.value }))}
                                className="w-24 border border-slate-300 rounded-lg px-3 py-1.5 text-sm font-bold outline-hidden focus:border-indigo-400" />
                              {ans?.essay_text?.trim() && (
                                <button type="button" disabled={aiGradingIds.has(q.id)}
                                  onClick={() => runAiGrading(selectedAttempt.id, q, (ans.essay_text ?? '').trim())}
                                  className="text-[11px] font-bold text-violet-600 hover:text-violet-800 disabled:opacity-40 transition-colors">
                                  <Ikon nama="🔄" ukuran="1em" className="inline-block align-[-0.12em]" /> {aiFeedback[q.id] || aiError[q.id] ? 'Nilai Ulang dengan AI' : 'Nilai dengan AI'}
                                </button>
                              )}
                            </div>
                          </div>
                        ) : (
                          manualScores[q.id] !== undefined && (
                            <div className="flex items-center gap-2">
                              <span className="text-xs font-bold text-slate-600">Nilai:</span>
                              <span className="text-sm font-black text-indigo-700">{manualScores[q.id]}</span>
                            </div>
                          )
                        )}
                      </div>
                    </div>
                  );
                }
                const userAnswer = ans?.answer ?? null;
                const isCorrect = userAnswer === q.correct_answer;
                const notAnswered = !userAnswer;
                return (
                  <div key={q.id}
                    className={`rounded-2xl border-2 p-5 ${notAnswered ? 'border-slate-200 bg-white' : isCorrect ? 'border-emerald-300 bg-emerald-50' : 'border-rose-300 bg-rose-50'}`}>
                    <div className="flex items-start gap-3 mb-3">
                      <span className={`w-7 h-7 rounded-lg flex items-center justify-center text-xs font-black shrink-0 text-white ${notAnswered ? 'bg-slate-400' : isCorrect ? 'bg-emerald-500' : 'bg-rose-500'}`}>
                        {notAnswered ? '—' : isCorrect ? '✓' : '✗'}
                      </span>
                      <div className="flex-1">
                        <p className="text-xs font-bold text-slate-500 mb-1">Soal {idx+1} · <span className={`${DIFF_COLOR[q.difficulty].split(' ')[1]}`}>{q.difficulty}</span></p>
                        <p className="text-sm font-semibold text-slate-800 leading-relaxed">{q.question}</p>
                        <GambarSoal url={q.gambar_url} tinggi="max-h-48" className="mx-0! mt-2 border border-slate-200" />
                      </div>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 ml-2 sm:ml-10">
                      {(['A','B','C','D'] as const).map(opt => {
                        const optVal = (q as any)[`option_${opt.toLowerCase()}`];
                        const isUserChoice = userAnswer === opt;
                        const isCorrectOpt = q.correct_answer === opt;
                        let style = 'bg-white border-slate-200 text-slate-600';
                        if (isCorrectOpt) style = 'bg-emerald-50 border-emerald-400 text-emerald-800 font-bold';
                        if (isUserChoice && !isCorrectOpt) style = 'bg-rose-50 border-rose-400 text-rose-800 font-bold';
                        return (
                          <div key={opt} className={`flex items-center gap-2 px-3 py-2 rounded-xl border-2 text-xs transition-all ${style}`}>
                            <span className={`w-5 h-5 rounded-sm flex items-center justify-center text-[11px] font-black shrink-0 ${isCorrectOpt ? 'bg-emerald-500 text-white' : isUserChoice ? 'bg-rose-500 text-white' : 'bg-slate-200 text-slate-600'}`}>{opt}</span>
                            <span className="flex-1">{optVal}</span>
                            {isCorrectOpt && <span className="text-emerald-700 font-bold">✓ Benar</span>}
                            {isUserChoice && !isCorrectOpt && <span className="text-rose-600 font-bold">← Pilihan</span>}
                          </div>
                        );
                      })}
                    </div>
                    {notAnswered && <p className="ml-2 sm:ml-10 mt-2 text-xs text-slate-500 italic">Tidak dijawab</p>}
                  </div>
                );
              })}
              {bolehNilai && questions.some(q => q.question_type === 'essay') && (
                <div className="sticky bottom-4 flex justify-end items-center gap-2 pr-14">
                  <button type="button" disabled={menilaiBorongan || savingGrade}
                    onClick={() => selectedAttempt && nilaiBorongan(selectedAttempt.id, questions, answerDetails)}
                    title="Menilai semua jawaban essay peserta ini dalam satu permintaan ke AI"
                    className="px-4 py-3 bg-white hover:bg-violet-50 text-violet-700 text-sm font-bold rounded-xl shadow-lg border border-violet-200 transition-all disabled:opacity-60 flex items-center gap-2">
                    {menilaiBorongan
                      ? <><span className="w-4 h-4 border-2 border-violet-200 border-t-violet-600 rounded-full animate-spin" />Menilai...</>
                      : <>🤖 Nilai Semua Essay</>}
                  </button>
                  <button onClick={handleSaveManualGrade} disabled={savingGrade}
                    className="px-6 py-3 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-bold rounded-xl shadow-lg transition-all disabled:opacity-60 flex items-center gap-2">
                    {savingGrade ? <><span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />Menyimpan...</> : '💾 Simpan Nilai Essay'}
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
        {dialog && <AppDialog dialog={dialog} onClose={() => setDialog(null)} />}
      </div>
    );
  }

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 px-4 sm:px-8 py-3 sm:py-5 border-b border-slate-200 sticky top-0 z-10"
        style={{ background: '#ffffff' }}>
        <div>
          <h1 className="text-base sm:text-xl font-bold text-slate-800 tracking-tight">{isAdminView ? `👁️ Jawaban — ${user.full_name}` : '📋 Lihat Jawaban Saya'}</h1>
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
