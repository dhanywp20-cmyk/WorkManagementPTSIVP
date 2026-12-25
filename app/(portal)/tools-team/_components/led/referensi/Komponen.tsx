'use client';
import { Ikon } from '@/components/ui/Ikon';
import { BRAND_UMUM } from '@/lib/av/hitung/inti';
import { Copy } from 'lucide-react';
import { useState } from 'react';
import type { InfoBaris } from './useReferensiLED';

export const sel = 'rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-sm text-slate-900 tabular-nums focus:outline-hidden focus:ring-2 focus:ring-blue-200 focus:border-blue-400 disabled:bg-slate-50 disabled:text-slate-600';

export function SelAngka({ nilai, onUbah, lebar = 'w-20', label, mati }: { nilai: number; onUbah: (v: number) => void; lebar?: string; label: string; mati?: boolean }) {
  const [teks, setTeks] = useState<string | null>(null);
  return (
    <input type="number" inputMode="decimal" aria-label={label} disabled={mati} value={teks ?? String(nilai)}
      onChange={e => { setTeks(e.target.value); const v = parseFloat(e.target.value.replace(',', '.')); if (Number.isFinite(v) && v >= 0) onUbah(v); }}
      onBlur={() => setTeks(null)} className={`${sel} ${lebar}`} />
  );
}

export function SelTeks({ nilai, onUbah, lebar = 'w-28', label, mati, maks }: { nilai: string; onUbah: (v: string) => void; lebar?: string; label: string; mati?: boolean; maks?: number }) {
  return <input type="text" aria-label={label} disabled={mati} maxLength={maks} value={nilai} onChange={e => onUbah(e.target.value)} className={`${sel} ${lebar}`} />;
}

export function NamaBrand({ nilai, onSimpan, mati }: { nilai: string; onSimpan: (v: string) => void; mati?: boolean }) {
  const [teks, setTeks] = useState<string | null>(null);
  const simpan = () => { if (teks !== null && teks.trim() && teks.trim() !== nilai) onSimpan(teks.trim()); setTeks(null); };
  return (
    <input type="text" aria-label="Nama brand" value={teks ?? nilai} maxLength={60} disabled={mati || nilai === BRAND_UMUM}
      onChange={e => setTeks(e.target.value)} onBlur={simpan} onKeyDown={e => { if (e.key === 'Enter') (e.target as HTMLInputElement).blur(); }}
      className={`${sel} w-36 font-semibold disabled:bg-slate-50 disabled:text-slate-500`} />
  );
}

export function Hapus({ onKlik, label }: { onKlik: () => void; label: string }) {
  return (
    <button type="button" onClick={onKlik} aria-label={label} title={label}
      className="w-8 h-8 grid place-items-center rounded-lg text-slate-500 hover:text-rose-700 hover:bg-rose-50">
      <Ikon nama="🗑" ukuran={15} />
    </button>
  );
}

export function Salin({ onKlik, label }: { onKlik: () => void; label: string }) {
  return (
    <button type="button" onClick={onKlik} aria-label={label} title={label}
      className="w-8 h-8 grid place-items-center rounded-lg text-slate-500 hover:text-blue-700 hover:bg-blue-50">
      <Copy size={15} />
    </button>
  );
}

export function AsalBaris({ info }: { info: InfoBaris }) {
  if (info.kembar) return <span className="inline-block whitespace-nowrap rounded-sm bg-rose-100 px-1.5 py-0.5 text-[11px] font-bold text-rose-800">Kembar{info.baru ? ' · belum dikirim' : ''}</span>;
  if (info.baru) return <span className="inline-block whitespace-nowrap rounded-sm bg-amber-100 px-1.5 py-0.5 text-[11px] font-bold text-amber-900">Belum dikirim</span>;
  return <span className="block max-w-32 truncate text-[11.5px] text-slate-600" title={info.oleh ? `Ditambahkan ${info.oleh}` : 'Tabel bawaan / Admin'}>{info.oleh || 'Bawaan'}</span>;
}

export const idBaris = (jenis: string, i: number) => `ref-${jenis}-${i}`;

export const warnaBaris = (info: InfoBaris) => (info.kembar ? 'bg-rose-50' : info.baru ? 'bg-amber-50/60' : '');

export const kelasNo = 'px-2 py-1 text-right text-[12px] tabular-nums text-slate-500';

export const th = 'px-2 py-2 text-left text-[11px] font-bold uppercase tracking-wider text-slate-600 whitespace-nowrap';

export const td = 'px-1.5 py-1 align-middle';

export function Tambah({ onKlik, teks }: { onKlik: () => void; teks: string }) {
  return (
    <button type="button" onClick={onKlik}
      className="mt-2 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold border border-slate-200 text-blue-700 hover:bg-blue-50">
      + {teks}
    </button>
  );
}
