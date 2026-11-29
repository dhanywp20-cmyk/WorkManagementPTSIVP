'use client';
import { cloneElement, isValidElement, type CSSProperties, type ReactElement, type ReactNode } from 'react';
import type { MenuNav } from './nav-bawah';

const WARNA_MODUL: Record<string, [string, string]> = {
  'reminder-schedule': ['#ecfeff', '#0e7490'], 'ticket-troubleshooting': ['#fef2f2', '#b91c1c'],
  'project-progress': ['#f0fdf4', '#15803d'], 'request-design-project': ['#f5f3ff', '#6d28d9'],
  'daily-report': ['#fffbeb', '#b45309'], 'picket-showroom': ['#eff6ff', '#1d4ed8'], 'kpi-team': ['#fdf2f8', '#be185d'],
  'summary-project': ['#eef2ff', '#4338ca'], 'form-bast': ['#fff7ed', '#c2410c'], 'incentive-pts': ['#ecfdf5', '#047857'],
  'tools-team': ['#f0f9ff', '#0369a1'], 'learning-center': ['#eef2ff', '#3730a3'], 'tech-note': ['#fff1f2', '#be123c'],
  'unit-movement': ['#f1f5f9', '#334155'], 'database-pts': ['#f0fdfa', '#0f766e'],
};

export const warnaModul = (key: string): [string, string] => WARNA_MODUL[key] ?? ['#f1f5f9', '#334155'];

export function IkonNav({ ikon, ukuran }: { ikon: ReactNode; ukuran: number }) {
  if (isValidElement(ikon) && ikon.type === 'svg') {
    return cloneElement(ikon as ReactElement<{ className?: string; style?: CSSProperties }>, { className: '', style: { width: ukuran, height: ukuran } });
  }
  return <span className="leading-none" style={{ fontSize: ukuran - 2 }}>{ikon}</span>;
}

export function Lencana({ n, cincin = '#ffffff' }: { n?: number; cincin?: string }) {
  if (!n || n <= 0) return null;
  return (
    <span className="absolute -top-1.5 -right-1.5 min-w-[18px] h-[18px] px-1 rounded-full bg-red-600 text-white text-[11px] font-black flex items-center justify-center"
      style={{ boxShadow: `0 0 0 2px ${cincin}` }}>
      {n > 99 ? '99+' : n}
    </span>
  );
}

export function UbinMenu({ m, onPilih }: { m: MenuNav; onPilih: () => void }) {
  const [latar, warna] = warnaModul(m.key);
  return (
    <button type="button" onClick={onPilih} aria-current={m.aktif ? 'page' : undefined}
      className="flex flex-col items-center gap-1.5 min-w-0 py-1 rounded-2xl active:scale-95 transition-transform">
      <span className="relative w-[52px] h-[52px] rounded-2xl flex items-center justify-center"
        style={{ background: latar, color: warna, boxShadow: m.aktif ? `0 0 0 2px ${warna}` : undefined }}>
        <IkonNav ikon={m.ikon} ukuran={24} />
        <Lencana n={m.badge} />
      </span>
      <span className={`w-full text-center text-[12px] leading-tight text-slate-700 truncate ${m.aktif ? 'font-bold' : 'font-medium'}`}>
        {m.pendek ?? m.label}
      </span>
    </button>
  );
}
