'use client';

import { angkaAtauApaAdanya } from '../ui/AngkaNaik';
import React from 'react';
import { BAYANG } from '@/lib/tampilan/token';

function campurPutih(hex: string, kadar: number): string {
  const h = hex.replace('#', '');
  const utuh = h.length === 3 ? h.split('').map(c => c + c).join('') : h;
  const r = parseInt(utuh.slice(0, 2), 16);
  const g = parseInt(utuh.slice(2, 4), 16);
  const b = parseInt(utuh.slice(4, 6), 16);
  const c = (v: number) => Math.round(v * kadar + 255 * (1 - kadar));
  return `rgb(${c(r)}, ${c(g)}, ${c(b)})`;
}

export interface StatCardItem {
  label: string;
  value: React.ReactNode;
  sub?: string;
  accent: string;
  onClick?: () => void;
  active?: boolean;
}

export function StatCard({ label, value, sub, accent, onClick, active = false }: StatCardItem) {
  const bisaDiklik = typeof onClick === 'function';

  const isi = (
    <>
      <span className="absolute left-0 top-0 bottom-0 w-1" style={{ background: accent, opacity: active ? 1 : 0.55 }} />
      <div className="flex items-baseline justify-between gap-2">
        <span className="angka-timbul text-lg sm:text-[28px] font-bold tracking-tight leading-none tabular-nums" style={{ color: active ? accent : '#0f172a' }}>
          {angkaAtauApaAdanya(value)}
        </span>
        {active && (
          <span className="text-[10px] font-bold uppercase tracking-widest whitespace-nowrap" style={{ color: accent }}>
            Aktif
          </span>
        )}
      </div>
      <div>
        <p className="text-[11px] sm:text-[13px] font-bold leading-tight" style={{ color: active ? accent : '#1e293b' }}>{label}</p>
        {sub && <p className="text-[10px] sm:text-[11px] font-medium leading-tight text-slate-600">{sub}</p>}
      </div>
    </>
  );

  const gaya: React.CSSProperties = {
    background: active ? campurPutih(accent, 0.10) : '#ffffff',
    border: `1px solid ${active ? accent : 'rgba(15,23,42,0.10)'}`,
    boxShadow: active ? `0 0 0 1px ${accent}, ${BAYANG.kartu3d}` : BAYANG.kartu3d,
  };

  const kelasDasar = 'relative overflow-hidden rounded-lg sm:rounded-xl px-2.5 py-2 sm:px-4 sm:py-3.5 flex flex-col gap-0.5 sm:gap-1.5';

  if (!bisaDiklik) {
    return <div data-kartu3d className={kelasDasar} style={gaya}>{isi}</div>;
  }

  return (
    <button type="button" data-kartu3d onClick={onClick} aria-pressed={active} title={`Filter: ${label}`}
      className={`${kelasDasar} text-left cursor-pointer select-none transition-all duration-200 hover:-translate-y-0.5 focus:outline-hidden focus-visible:ring-2 focus-visible:ring-offset-2`}
      style={gaya}>
      {isi}
    </button>
  );
}

export function StatCardGrid({ items, cols = 4, className = '' }: {
  items: StatCardItem[];
  cols?: 3 | 4 | 5 | 6;
  className?: string;
}) {
  const kolom = { 3: 'md:grid-cols-3', 4: 'md:grid-cols-4', 5: 'md:grid-cols-3 xl:grid-cols-5', 6: 'md:grid-cols-3 xl:grid-cols-6' }[cols];
  return (
    <div className={`grid grid-cols-2 ${kolom} gap-2 sm:gap-3 [&>*:last-child:nth-child(odd)]:col-span-2 md:[&>*:last-child:nth-child(odd)]:col-span-1 ${className}`}>
      {items.map((it, i) => <StatCard key={`${it.label}-${i}`} {...it} />)}
    </div>
  );
}
