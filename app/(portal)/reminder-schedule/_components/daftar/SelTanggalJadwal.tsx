'use client';

import { Ikon } from '@/components/ui/Ikon';
import type { Reminder } from '../shared';

interface SelTanggalJadwalProps {
  uniqueDates: string[];
  fmtShort: (d: string) => string;
  r: Reminder;
  today: boolean;
}

export function SelTanggalJadwal({ uniqueDates, fmtShort, r, today }: SelTanggalJadwalProps) {
  return (
    <td className="px-2 py-1 border-r border-gray-200 align-middle">
      {uniqueDates.length > 1 ? (
        <div className="inline-flex flex-col items-center px-2 py-1 rounded-lg text-center" title={uniqueDates.map(fmtShort).join(', ')}
          style={{ background: 'rgba(99,102,241,0.08)', border: '1px solid rgba(99,102,241,0.2)' }}>
          <span className="text-sm font-black leading-none" style={{ color: '#4f46e5' }}><Ikon nama="🗓" ukuran="1em" className="inline-block align-[-0.12em]" /> {uniqueDates.length}h</span>
          <span className="text-[10px] font-bold uppercase leading-tight" style={{ color: '#6366f1' }}>
            {fmtShort(uniqueDates[0])}–{fmtShort(uniqueDates[uniqueDates.length - 1])}
          </span>
          {r.due_time && <span className="text-[10px] text-gray-500 leading-tight">{r.due_time}</span>}
        </div>
      ) : (
        <div className="inline-flex flex-col items-center px-2 py-1 rounded-lg text-center"
          style={{
            background: today ? 'rgba(220,38,38,0.12)' : 'rgba(99,102,241,0.08)',
            border: today ? '1px solid rgba(220,38,38,0.35)' : '1px solid rgba(99,102,241,0.2)',
          }}>
          <span className="text-base font-black leading-none" style={{ color: today ? '#dc2626' : '#4f46e5' }}>
            {new Date(r.due_date + 'T00:00:00').getDate()}
          </span>
          <span className="text-[10px] font-bold uppercase leading-tight" style={{ color: today ? '#dc2626' : '#6366f1' }}>
            {new Date(r.due_date + 'T00:00:00').toLocaleDateString('id-ID', { month: 'short', year: '2-digit' })}
          </span>
          {r.due_time && <span className="text-[10px] text-gray-500 leading-tight">{r.due_time}</span>}
        </div>
      )}
    </td>
  );
}
