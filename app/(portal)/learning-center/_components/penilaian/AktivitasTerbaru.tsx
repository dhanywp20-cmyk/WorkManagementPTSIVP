'use client';

import { fmtDate, GradingStatusBadge } from '../shared';
import { IkonTeks } from '@/components/ui/Ikon';
import { SectionHeader } from './SectionHeader';

export function AktivitasTerbaru({ attempts }: { attempts: any[] }) {
  return (
    <section>
      <SectionHeader><IkonTeks nama="🕐" />Aktivitas Terbaru Saya</SectionHeader>
      <div className="bg-white/90 rounded-2xl border border-slate-200 shadow-xs divide-y divide-slate-100 overflow-hidden">
        {attempts.slice(0, 5).map((a) => {
          const pending = a.grading_status === 'pending_review';
          const score   = a.score ?? 0;
          const passing = a.lc_quiz_sessions?.passing_grade ?? 70;
          return (
            <div key={a.id} className="flex items-center gap-4 px-6 py-3.5">
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-sm font-black shrink-0
                ${pending ? 'bg-amber-100 text-amber-700' : score >= passing ? (score >= 80 ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700') : 'bg-rose-100 text-rose-600'}`}>
                {pending ? '⏳' : score.toFixed(0)}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-slate-800 truncate">{a.lc_quiz_sessions?.session_name ?? '—'}</p>
                <p className="text-xs text-slate-500 truncate">{a.lc_quiz_sessions?.materi_name ?? ''}</p>
              </div>
              <GradingStatusBadge attempt={a} />
              <span className="text-xs text-slate-500 shrink-0">{a.submitted_at ? fmtDate(a.submitted_at) : '—'}</span>
            </div>
          );
        })}
      </div>
    </section>
  );
}
