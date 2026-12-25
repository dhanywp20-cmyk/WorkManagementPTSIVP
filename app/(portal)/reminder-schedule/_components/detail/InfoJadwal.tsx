'use client';

import { SectionHeaderSmall, Username } from '@/components';
import { IkonTeks, Ikon } from '@/components/ui/Ikon';
import { formatDate, Reminder } from '../shared';

export function InfoJadwal({ detailReminder }: { detailReminder: Reminder }) {
  return (
    <div>
      <SectionHeaderSmall icon="📋" title="Detail Jadwal" />
      <div className="mt-3 grid grid-cols-2 gap-4">
        <div className="rounded-xl p-4" style={{ background: 'rgba(255,255,255,0.6)', border: '1px solid rgba(0,0,0,0.08)' }}>
          <p className="text-[11px] font-bold tracking-widest uppercase mb-2" style={{ color: '#64748b' }}>Ditugaskan ke</p>
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold"
              style={{ background: 'rgba(220,38,38,0.2)', color: '#dc2626' }}>
              {detailReminder.assign_name.charAt(0).toUpperCase()}
            </div>
            <div className="min-w-0">
              <p className="text-sm font-bold text-slate-800 wrap-break-word">{detailReminder.assign_name}</p>
              <p className="text-xs truncate" title={detailReminder.assigned_to ?? ''} style={{ color: '#64748b' }}><Username value={detailReminder.assigned_to} /></p>
            </div>
          </div>
        </div>
        <div className="rounded-xl p-4" style={{ background: 'rgba(255,255,255,0.6)', border: '1px solid rgba(0,0,0,0.08)' }}>
          <p className="text-[11px] font-bold tracking-widest uppercase mb-2" style={{ color: '#64748b' }}><IkonTeks nama="📅" />Jadwal</p>
          <p className="text-sm font-bold text-slate-800">{formatDate(detailReminder.due_date)}</p>
          <p className="text-xs mt-0.5" style={{ color: '#64748b' }}><Ikon nama="⏰" ukuran="1em" className="inline-block align-[-0.12em]" /> {detailReminder.due_time}</p>
        </div>
      </div>
    </div>
  );
}
