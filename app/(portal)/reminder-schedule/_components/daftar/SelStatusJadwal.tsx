'use client';

import { IkonTeks } from '@/components/ui/Ikon';
import { StatusBadge } from './Badges';
import type { GuestUser, Reminder } from '../shared';

interface SelStatusJadwalProps {
  group: Reminder[];
  guestUsers: GuestUser[];
}

export function SelStatusJadwal({ group, guestUsers }: SelStatusJadwalProps) {
  return (
    <td className="px-3 py-3 border-r border-gray-200 align-middle">
      {(() => {
        const counts: Record<string,number> = {};
        for (const gr of group) counts[gr.status] = (counts[gr.status]||0)+1;
        const entries = Object.entries(counts);
        if (entries.length === 1) {
          return <>
            <StatusBadge status={group[0].status} />
            {group[0].wa_sent_h1 && <p className="text-[10px] font-bold text-green-700 mt-0.5"><IkonTeks nama="✅" />WA H-1</p>}
          </>;
        }
        return (
          <div className="space-y-0.5">
            {entries.map(([s,n]) => (
              <div key={s} className="flex items-center gap-1">
                <StatusBadge status={s as any} />
                <span className="text-[10px] text-gray-500 font-bold">{n}×</span>
              </div>
            ))}
          </div>
        );
      })()}
      {!group[0].assigned_to && group[0].notes?.includes('[REQUEST SALES]') && (
        group[0].routing_status === 'internal_review'
          ? <span className="inline-flex items-center gap-1 mt-1 px-1.5 py-0.5 text-[10px] font-bold text-white" style={{ background: '#f59e0b' }} title="Menunggu review Sales Internal sebelum Admin bisa proses">
              <IkonTeks nama="🔍" />Review: {guestUsers.find(g => g.id === group[0].internal_sales_id)?.full_name ?? '—'}
            </span>
          : <span className="inline-flex items-center gap-1 mt-1 px-1.5 py-0.5 text-[10px] font-bold text-white" style={{ background: '#2563eb' }}
              title={group[0].created_by ? `Diinput oleh: ${group[0].created_by}${group[0].sales_name ? ` - atas nama Sales: ${group[0].sales_name}` : ''}` : undefined}>
              <IkonTeks nama="📩" />Req. Sales
            </span>
      )}
    </td>
  );
}
