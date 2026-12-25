'use client';
import { useState, type ReactNode } from 'react';
import type { KolomData } from '@/lib/tampilan/papan';

const BATAS = 40;

export function KartuPapan({ judul, sub, chip, kaki, aksen, sorot, onClick }: {
  judul: string; sub?: ReactNode; chip?: ReactNode; kaki?: ReactNode; aksen?: string; sorot?: boolean; onClick?: () => void;
}) {
  return (
    <button type="button" onClick={onClick}
      className={`w-full text-left rounded-xl border px-3 py-2 shadow-xs transition-colors duration-150 hover:border-slate-300 hover:shadow-sm focus:outline-hidden focus-visible:ring-2 focus-visible:ring-slate-400 ${
        sorot ? 'bg-red-50/70 border-red-200' : 'bg-white border-slate-200'}`}
      style={aksen ? { borderLeftWidth: 3, borderLeftColor: aksen } : undefined}>
      <p className="text-[13px] font-bold leading-snug text-slate-800 line-clamp-2">{judul}</p>
      {sub && <div className="mt-0.5 text-[11.5px] leading-snug text-slate-500 line-clamp-2">{sub}</div>}
      {chip && <div className="mt-1.5 flex flex-wrap items-center gap-1">{chip}</div>}
      {kaki && <div className="mt-1.5 flex items-center justify-between gap-2 text-[11px] text-slate-500">{kaki}</div>}
    </button>
  );
}

export function ChipPapan({ children, warna = 'slate' }: { children: ReactNode; warna?: 'slate' | 'merah' | 'kuning' | 'hijau' | 'biru' | 'ungu' }) {
  const kelas = {
    slate: 'bg-slate-100 text-slate-600', merah: 'bg-red-100 text-red-700', kuning: 'bg-amber-100 text-amber-800',
    hijau: 'bg-emerald-100 text-emerald-700', biru: 'bg-blue-100 text-blue-700', ungu: 'bg-violet-100 text-violet-700',
  }[warna];
  return <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10.5px] font-bold ${kelas}`}>{children}</span>;
}

function Kolom<T>({ k, kolom, kunci, kartu }: { k: string; kolom: KolomData<T>; kunci: (x: T) => string; kartu: (x: T) => ReactNode }) {
  const [semua, setSemua] = useState(false);
  const tampil = semua ? kolom.isi : kolom.isi.slice(0, BATAS);
  return (
    <section aria-label={`${kolom.judul}: ${kolom.isi.length}`} className="flex w-[78vw] max-w-[290px] shrink-0 snap-start flex-col rounded-2xl bg-slate-100/80 sm:w-[270px]">
      <header className="flex items-center gap-2 px-3 pt-2.5 pb-2">
        <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ background: kolom.warna }} aria-hidden="true" />
        <h3 className="flex-1 truncate text-[12px] font-bold uppercase tracking-[0.06em] text-slate-600">{kolom.judul}</h3>
        <span className="rounded-full bg-white px-2 py-0.5 text-[11px] font-bold tabular-nums text-slate-600">{kolom.isi.length}</span>
      </header>
      <div className="flex max-h-[62vh] flex-col gap-1.5 overflow-y-auto px-2 pb-2" data-kolom={k}>
        {tampil.map(x => <div key={kunci(x)}>{kartu(x)}</div>)}
        {!kolom.isi.length && <p className="rounded-xl border border-dashed border-slate-300 px-3 py-4 text-center text-[11.5px] text-slate-500">Kosong</p>}
        {kolom.isi.length > tampil.length && (
          <button type="button" onClick={() => setSemua(true)} className="rounded-lg px-2 py-1.5 text-[11.5px] font-semibold text-slate-600 hover:bg-white">
            Tampilkan {kolom.isi.length - tampil.length} lagi
          </button>
        )}
      </div>
    </section>
  );
}

export function PapanKanban<T>({ kolom, kunci, kartu, label }: { kolom: KolomData<T>[]; kunci: (x: T) => string; kartu: (x: T) => ReactNode; label: string }) {
  return (
    <div className="flex snap-x gap-3 overflow-x-auto p-3 sm:p-4" role="region" aria-label={label}>
      {kolom.map(c => <Kolom key={c.k} k={c.k} kolom={c} kunci={kunci} kartu={kartu} />)}
    </div>
  );
}
