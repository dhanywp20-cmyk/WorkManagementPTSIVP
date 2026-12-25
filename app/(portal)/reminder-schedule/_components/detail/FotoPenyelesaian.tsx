'use client';

import { Ikon, IkonTeks } from '@/components/ui/Ikon';
import { Reminder } from '../shared';

export function FotoPenyelesaian({ detailReminder }: { detailReminder: Reminder }) {
  return (
    <div className="rounded-2xl overflow-hidden" style={{ border: '1.5px solid rgba(16,185,129,0.35)', background: 'rgba(16,185,129,0.05)' }}>
      <div className="px-4 py-2.5 flex items-center gap-2" style={{ background: 'rgba(16,185,129,0.12)', borderBottom: '1px solid rgba(16,185,129,0.2)' }}>
        <span className="text-base"><Ikon nama="📸" ukuran="1em" className="inline-block align-[-0.12em]" /></span>
        <p className="text-[11px] font-bold tracking-widest uppercase" style={{ color: '#047857' }}>Foto Bukti Selesai</p>
      </div>
      <div className="p-3">
        <img
          src={detailReminder.completion_photo_url}
          alt="Foto bukti selesai"
          loading="lazy"
          decoding="async"
          className="w-full rounded-xl object-cover cursor-pointer hover:opacity-90 transition-opacity"
          style={{ maxHeight: 220 }}
          onClick={() => window.open(detailReminder.completion_photo_url, '_blank')}
        />
        <a
          href={detailReminder.completion_photo_url}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-2 flex items-center justify-center gap-1.5 text-[11px] font-bold text-emerald-700 hover:text-emerald-900 transition-colors">
          <IkonTeks nama="🔗" />Buka foto di tab baru
        </a>
      </div>
    </div>
  );
}
