'use client';

import { Ikon } from '@/components/ui/Ikon';

export function TabBtn({ label, icon, active, onClick, badge }: {
  label: string; icon: string; active: boolean; onClick: () => void; badge?: number;
}) {
  return (
    <button onClick={onClick}
      className="flex items-center gap-2 px-4 py-2.5 rounded-xl font-bold text-sm transition-all relative whitespace-nowrap shrink-0"
      style={active
        ? { background: '#0f172a', color: 'white' }
        : { background: '#ffffff', color: '#475569', border: '1px solid #e2e8f0' }}>
      <Ikon nama={icon} ukuran={15} />
      {label}
      {badge !== undefined && badge > 0 && (
        <span className="ml-1 min-w-[18px] h-[18px] rounded-full flex items-center justify-center text-[11px] font-black px-1"
          style={{ background: active ? 'rgba(255,255,255,0.3)' : '#ef4444', color: 'white' }}>
          {badge > 99 ? '99+' : badge}
        </span>
      )}
    </button>
  );
}
