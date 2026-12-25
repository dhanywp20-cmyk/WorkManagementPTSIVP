'use client';

import type { HasilPeringkat } from '@/lib/kuis/peringkat';
import { fmtDate, GradingStatusBadge, ScoreBadge } from '../shared';
import { IkonTeks } from '@/components/ui/Ikon';
import { SectionHeader } from './SectionHeader';

interface RekapNilaiProps {
  daftar: any[];
  peringkat: HasilPeringkat | null;
  sedangMencari: boolean;
  onReview: (attempt: any) => void;
}

export function RekapNilai({ daftar, peringkat, sedangMencari, onReview }: RekapNilaiProps) {
  return (
    <section>
      <SectionHeader><IkonTeks nama="📋" />Rekap Nilai Per Quiz</SectionHeader>
      <div className="bg-white/90 rounded-2xl border border-slate-200 shadow-xs overflow-hidden overflow-x-auto">
        <table className="w-full text-sm table-zebra" style={{ minWidth: '520px' }}>
          <thead className="border-b border-slate-200 bg-slate-50">
            <tr>
              <th className="px-5 py-3 text-left text-xs font-bold text-slate-600 uppercase tracking-widest">Quiz</th>
              <th className="px-5 py-3 text-center text-xs font-bold text-slate-600 uppercase tracking-widest whitespace-nowrap"
                title="Peringkat Anda DI SESI INI SAJA. Angka ini tidak ikut berubah ketika ada sesi quiz lain berjalan.">
                Peringkat Sesi
              </th>
              <th className="px-5 py-3 text-center text-xs font-bold text-slate-600 uppercase tracking-widest">Skor</th>
              <th className="px-5 py-3 text-center text-xs font-bold text-slate-600 uppercase tracking-widest">Benar</th>
              <th className="px-5 py-3 text-center text-xs font-bold text-slate-600 uppercase tracking-widest">Status</th>
              <th className="px-5 py-3 text-center text-xs font-bold text-slate-600 uppercase tracking-widest">Tanggal</th>
              <th className="px-5 py-3 text-center text-xs font-bold text-slate-600 uppercase tracking-widest">Detail</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {daftar.length === 0 && (
              <tr><td colSpan={7} className="text-center py-10 text-slate-500">
                {sedangMencari ? 'Tidak ada hasil' : 'Belum ada quiz yang diselesaikan'}
              </td></tr>
            )}
            {daftar.map((a) => {
              const ps = peringkat?.peringkatSesi?.[a.id];
              return (
              <tr key={a.id} className="hover:bg-slate-50">
                <td className="px-5 py-3.5 font-semibold text-slate-800">{a.lc_quiz_sessions?.session_name ?? '-'}</td>
                <td className="px-5 py-3.5 text-center whitespace-nowrap">
                  {ps
                    ? <span className="inline-flex items-baseline gap-1">
                        <span className={`text-sm font-black ${ps.rank === 1 ? 'text-amber-700' : ps.rank <= 3 ? 'text-slate-600' : 'text-slate-700'}`}>
                          {ps.rank <= 3 ? ['🥇','🥈','🥉'][ps.rank - 1] : `#${ps.rank}`}
                        </span>
                        <span className="text-[11px] text-slate-500">dari {ps.total}</span>
                      </span>
                    : <span className="text-slate-400 text-xs">—</span>}
                </td>
                <td className="px-5 py-3.5 text-center"><ScoreBadge score={a.score} passing={a.lc_quiz_sessions?.passing_grade ?? 70} /></td>
                <td className="px-5 py-3.5 text-center text-slate-600">{a.total_correct}/{a.total_questions}</td>
                <td className="px-5 py-3.5 text-center">
                  <GradingStatusBadge attempt={a} />
                </td>
                <td className="px-5 py-3.5 text-center text-slate-500 text-xs">{a.submitted_at ? fmtDate(a.submitted_at) : '—'}</td>
                <td className="px-5 py-3.5 text-center">
                  <button onClick={() => onReview(a)}
                    className="px-2 py-1 text-xs font-semibold bg-blue-50 text-blue-700 border border-blue-200 rounded-lg hover:bg-blue-100 transition-all">
                    <IkonTeks nama="📋" />Review
                  </button>
                </td>
              </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
}
