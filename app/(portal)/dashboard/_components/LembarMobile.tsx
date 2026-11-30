'use client';
import type { ReactNode } from 'react';
import { ModalPortal } from '@/components/shared/ModalPortal';

export function LembarMobile({ judul, onTutup, children }: { judul: string; onTutup: () => void; children: ReactNode }) {
  return (
    <ModalPortal>
      <div className="md:hidden fixed inset-0 z-500 flex flex-col justify-end" style={{ background: 'rgba(15,23,42,0.45)' }}
        onClick={e => { if (e.target === e.currentTarget) onTutup(); }}>
        <div role="dialog" aria-modal="true" aria-label={judul}
          className="lembar-mobile bg-white rounded-t-3xl max-h-[85dvh] flex flex-col text-slate-900"
          style={{ paddingBottom: 'env(safe-area-inset-bottom, 0px)', animation: 'fadeInUp 220ms ease both' }}>
          <div aria-hidden="true" className="w-10 h-1.5 rounded-full bg-slate-300 mx-auto mt-2.5 shrink-0" />
          <div className="flex items-center justify-between px-5 pt-1 shrink-0">
            <h2 className="text-lg font-bold">{judul}</h2>
            <button type="button" onClick={onTutup} aria-label="Tutup"
              className="w-11 h-11 -mr-2 rounded-xl flex items-center justify-center text-slate-600 active:bg-slate-100">
              <svg aria-hidden="true" focusable="false" className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" viewBox="0 0 24 24">
                <path d="M6 6l12 12M18 6L6 18" />
              </svg>
            </button>
          </div>
          <div className="overflow-y-auto px-5 pt-2 pb-5">{children}</div>
        </div>
      </div>
    </ModalPortal>
  );
}
