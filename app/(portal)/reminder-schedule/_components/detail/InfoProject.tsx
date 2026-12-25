'use client';

import { SectionHeaderSmall, InfoRow } from '@/components';
import { Ikon, IkonTeks } from '@/components/ui/Ikon';
import { REVIEW_TRIGGER_CATEGORIES, Reminder } from '../shared';

export function InfoProject({ detailReminder }: { detailReminder: Reminder }) {
  return (
    <div>
      <SectionHeaderSmall icon="🏢" title="Informasi Project" />
      <div className="mt-3 rounded-xl overflow-hidden" style={{ border: '1px solid rgba(0,0,0,0.08)' }}>
        {detailReminder.product && <InfoRow icon="📦" label="Product / Unit" value={detailReminder.product} />}
        {detailReminder.product_type && <InfoRow icon="🏷️" label="Tipe Produk" value={detailReminder.product_type} />}
        <InfoRow icon="👤" label="Nama Sales & Divisi" value={[detailReminder.sales_name, detailReminder.sales_division].filter(Boolean).join(' / ')} />
        {detailReminder.sales_name && (REVIEW_TRIGGER_CATEGORIES as readonly string[]).includes(detailReminder.category) && (
          <div className="flex items-center gap-3 px-4 py-3" style={{ borderBottom: '1px solid rgba(0,0,0,0.06)', background: 'rgba(124,58,237,0.04)' }}>
            <span className="text-base shrink-0"><Ikon nama="⭐" ukuran="1em" className="inline-block align-[-0.12em]" /></span>
            <div className="min-w-0 flex-1">
              <p className="text-[11px] font-bold tracking-widest uppercase" style={{ color: '#7c3aed' }}>Guest Review (Sales)</p>
              <p className="text-sm font-semibold text-violet-700">{detailReminder.sales_name}</p>
              {detailReminder.sales_division && <p className="text-[11px] text-violet-500">{detailReminder.sales_division}</p>}
            </div>
            <div className="flex flex-col items-end gap-1">
              {detailReminder.status === 'done' ? (
                <span className="text-[11px] font-bold px-2 py-1 rounded-full text-white" style={{ background: '#7c3aed' }}>
                  Form Review ✓
                </span>
              ) : (
                <span className="text-[11px] font-bold px-2 py-1 rounded-full" style={{ background: 'rgba(245,158,11,0.15)', color: '#b45309', border: '1px solid rgba(245,158,11,0.4)' }}>
                  <IkonTeks nama="⏳" />Setelah Completed
                </span>
              )}
            </div>
          </div>
        )}
        {detailReminder.pic_name && <InfoRow icon="🙋" label="Nama PIC Project" value={detailReminder.pic_name} />}
        {detailReminder.pic_phone && (
          <div className="flex items-center gap-3 px-4 py-3" style={{ borderBottom: '1px solid rgba(0,0,0,0.06)' }}>
            <span className="text-base shrink-0"><Ikon nama="📱" ukuran="1em" className="inline-block align-[-0.12em]" /></span>
            <div className="min-w-0 flex-1">
              <p className="text-[11px] font-bold tracking-widest uppercase" style={{ color: '#64748b' }}>No. Telepon PIC</p>
              <a href={`tel:${detailReminder.pic_phone}`} className="text-sm font-semibold hover:underline" style={{ color: '#60a5fa' }}
                onClick={e => e.stopPropagation()}>{detailReminder.pic_phone}</a>
            </div>
          </div>
        )}
        {detailReminder.description && <InfoRow icon="📝" label="Deskripsi" value={detailReminder.description} />}
      </div>
    </div>
  );
}
