'use client';
import { useEffect, useRef, useState } from 'react';
import { ChevronDown, Download, FileImage, FileText, Loader2, Presentation } from 'lucide-react';
import { FORMAT_UNDUH, type FormatUnduh } from './ekspor';

const IKON = { pdf: FileText, png: FileImage, pptx: Presentation } as const;

export function TombolUnduh({ pilih, sibuk, disabled, kecil, judul }: {
  pilih: (f: FormatUnduh) => void; sibuk?: boolean; disabled?: boolean; kecil?: boolean; judul?: string;
}) {
  const [buka, setBuka] = useState(false);
  const akar = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!buka) return;
    const luar = (e: PointerEvent) => { if (!akar.current?.contains(e.target as Node)) setBuka(false); };
    const esc = (e: KeyboardEvent) => { if (e.key === 'Escape') setBuka(false); };
    document.addEventListener('pointerdown', luar); document.addEventListener('keydown', esc);
    return () => { document.removeEventListener('pointerdown', luar); document.removeEventListener('keydown', esc); };
  }, [buka]);
  const ukuran = kecil ? 'px-2.5 py-1.5 text-[12px] rounded-lg' : 'px-3.5 py-2 text-[13px] rounded-xl';
  const ikon = kecil ? 13 : 15;
  return (
    <div ref={akar} className="relative inline-flex">
      <button type="button" disabled={disabled || sibuk} onClick={() => setBuka(v => !v)} aria-haspopup="menu" aria-expanded={buka} title={judul}
        className={`inline-flex items-center gap-1.5 font-bold text-white bg-blue-700 hover:bg-blue-800 disabled:opacity-50 ${ukuran}`}>
        {sibuk ? <Loader2 size={ikon} className="animate-spin" /> : <Download size={ikon} />} {kecil ? 'Unduh' : 'Download'}
        <ChevronDown size={ikon - 1} className={`transition-transform ${buka ? 'rotate-180' : ''}`} />
      </button>
      {buka && (
        <div role="menu" className="absolute right-0 top-full z-30 mt-1.5 w-60 rounded-xl border border-slate-200 bg-white p-1 shadow-lg">
          {FORMAT_UNDUH.map(({ f, label, ket }) => {
            const I = IKON[f];
            return (
              <button key={f} type="button" role="menuitem" onClick={() => { setBuka(false); pilih(f); }}
                className="flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left hover:bg-slate-50 focus-visible:bg-slate-50 focus-visible:outline-none">
                <I size={16} className="shrink-0 text-blue-700" />
                <span className="min-w-0">
                  <span className="block text-[13px] font-bold text-slate-900">{label}</span>
                  <span className="block text-[11.5px] text-slate-500">{ket}</span>
                </span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
