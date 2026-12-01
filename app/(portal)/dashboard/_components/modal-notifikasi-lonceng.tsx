'use client';
import { Ikon } from '@/components/shared/Ikon';
import { useEffect, useRef, useState } from 'react';
import { NotifBellProps } from './shared';

export function NotifBell({ icon: Icon, label, count, color, items, onItemClick, onMarkAllRead }: NotifBellProps) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    const tutup = () => setOpen(false);
    const saatEscape = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false); };
    document.addEventListener('mousedown', handler);
    window.addEventListener('blur', tutup);
    document.addEventListener('keydown', saatEscape);
    return () => {
      document.removeEventListener('mousedown', handler);
      window.removeEventListener('blur', tutup);
      document.removeEventListener('keydown', saatEscape);
    };
  }, []);

  const formatTime = (ts: string | null) => {
    if (!ts) return '';
    const d = new Date(ts);
    const now = new Date();
    const diffMs = now.getTime() - d.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    if (diffMins < 1) return 'Baru saja';
    if (diffMins < 60) return `${diffMins}m lalu`;
    const diffHrs = Math.floor(diffMins / 60);
    if (diffHrs < 24) return `${diffHrs}j lalu`;
    return d.toLocaleDateString('id-ID', { day: '2-digit', month: 'short' });
  };

  return (
    <div ref={ref} className="relative shrink-0">
      <button
        onClick={() => setOpen(o => !o)}
        aria-label={`${label}: ${count} notifikasi`} title={label} aria-expanded={open}
        className="notif-pil" data-ada={count > 0 ? '' : undefined}
        style={{ '--warna': color } as React.CSSProperties}
      >
        <Icon className="notif-pil-ikon w-4 h-4 shrink-0" />
        <span className="hidden 2xl:block">{label}</span>
        <span className="notif-hitung">{count > 99 ? '99+' : count}</span>
      </button>

      {open && (
        <div className="absolute top-full mt-2 right-0 z-40 rounded-xl overflow-hidden bg-white border border-slate-200 shadow-xl"
          style={{ width: 320, animation: 'dropIn 0.16s ease-out' }}>
          <div className="px-4 py-3 flex items-center justify-between border-b border-slate-100"
            style={{ '--warna': color } as React.CSSProperties}>
            <div className="flex items-center gap-2">
              <Icon className="notif-pil-ikon w-4 h-4 shrink-0" style={{ color }} />
              <span className="text-sm font-semibold text-slate-800">{label}</span>
            </div>
            {count > 0 && <span className="notif-hitung notif-hitung-ada">{count} baru</span>}
          </div>
          {onMarkAllRead && count > 0 && (
            <button onClick={() => onMarkAllRead()}
              className="w-full text-center py-2 text-[12px] font-semibold text-slate-600 hover:bg-slate-50 transition-colors border-b border-slate-100">
              Tandai semua dibaca
            </button>
          )}
          <div className="max-h-72 overflow-y-auto">
            {items.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-10 gap-2">
                <span className="text-slate-400"><Ikon nama="✅" ukuran={18} className="inline-block align-[-0.12em]" /></span>
                <p className="text-[13px] text-slate-500">Tidak ada notifikasi</p>
              </div>
            ) : (
              items.map((item) => (
                <button key={item.id} onClick={() => { onItemClick(item); setOpen(false); }}
                  className="w-full text-left px-4 py-3 flex items-start gap-3 hover:bg-slate-50 transition-colors border-b border-slate-100/80 last:border-0">
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-slate-800 truncate leading-tight">{item.title}</p>
                    <p className="text-[11px] text-slate-500 truncate mt-0.5">{item.subtitle}</p>
                  </div>
                  <span className="text-[11px] text-slate-500 shrink-0 mt-0.5">{formatTime(item.time)}</span>
                </button>
              ))
            )}
          </div>
          {items.length > 0 && (
            <div className="px-4 py-2.5 border-t border-slate-100">
              <p className="text-[11px] text-center text-slate-500 font-medium">Klik item untuk membuka</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
