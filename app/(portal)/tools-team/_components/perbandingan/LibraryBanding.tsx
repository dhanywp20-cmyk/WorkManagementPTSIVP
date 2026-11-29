'use client';
import { useMemo, useState } from 'react';
import { BadgeCheck, CopyPlus, Eye, Library, RefreshCw, Search } from 'lucide-react';
import type { Bahasa } from '@/lib/perbandingan/inti';
import { kategoriPustaka, type RingkasPustaka, saringPustaka } from '@/lib/perbandingan/pustaka';
import { TombolUnduh } from './TombolUnduh';
import type { FormatUnduh } from './ekspor';

const tgl = (s: string | null) => (s ? new Date(s).toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' }) : '');
const kecil = 'inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[12px] font-bold border border-slate-200 text-slate-700 hover:bg-slate-50 disabled:opacity-60';
const BAHASA: { v: Bahasa | ''; l: string }[] = [{ v: '', l: 'Semua' }, { v: 'en', l: 'English' }, { v: 'id', l: 'Indonesia' }];

export function LibraryBanding({ daftar, galat, muatUlang, sibuk, buka, dasar, unduh }: {
  daftar: RingkasPustaka[] | null; galat: string | null; muatUlang: () => void; sibuk: string | null;
  buka: (r: RingkasPustaka) => void; dasar: (r: RingkasPustaka) => void; unduh: (r: RingkasPustaka, f: FormatUnduh) => void;
}) {
  const [cari, setCari] = useState('');
  const [kategori, setKategori] = useState('');
  const [bahasa, setBahasa] = useState<Bahasa | ''>('');
  const semuaKategori = useMemo(() => kategoriPustaka(daftar ?? []), [daftar]);
  const tampil = useMemo(() => saringPustaka(daftar ?? [], { cari, kategori, bahasa }), [daftar, cari, kategori, bahasa]);
  if (!daftar) return <p className="text-[13px] text-slate-500 py-6 text-center">{galat ?? 'Memuat library…'}</p>;
  if (!daftar.length) {
    return (
      <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-4 py-10 text-center">
        <Library size={28} className="mx-auto text-slate-400" />
        <p className="mt-2 text-[14px] font-bold text-slate-800">Library masih kosong</p>
        <p className="text-[12.5px] text-slate-500">Comparison yang sudah disetujui Team PTS otomatis masuk ke sini dan bisa dipakai ulang oleh semua tim.</p>
      </div>
    );
  }
  const adaSaring = !!(cari || kategori || bahasa);
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-2">
        <label className="relative flex-1 min-w-[220px]">
          <Search size={14} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input value={cari} onChange={e => setCari(e.target.value)} placeholder="Cari judul, merek, atau model produk" aria-label="Cari di library"
            className="w-full rounded-lg border border-slate-200 bg-white pl-8 pr-2.5 py-2 text-base sm:text-[13px]" />
        </label>
        <select value={kategori} onChange={e => setKategori(e.target.value)} aria-label="Saring kategori"
          className="rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-base sm:text-[13px] font-semibold text-slate-700 max-w-[240px]">
          <option value="">Semua kategori ({daftar.length})</option>
          {semuaKategori.map(k => <option key={k.v} value={k.v}>{k.v} ({k.n})</option>)}
        </select>
        <div className="inline-flex rounded-lg border border-slate-200 bg-white overflow-hidden" role="group" aria-label="Saring bahasa">
          {BAHASA.map(b => (
            <button key={b.v || 'semua'} type="button" onClick={() => setBahasa(b.v)} aria-pressed={bahasa === b.v}
              className={`px-2.5 py-2 text-[12px] font-bold ${bahasa === b.v ? 'bg-slate-800 text-white' : 'text-slate-700 hover:bg-slate-50'}`}>{b.l}</button>
          ))}
        </div>
        <button type="button" onClick={muatUlang} className={`${kecil} py-2`} aria-label="Muat ulang library" title="Muat ulang"><RefreshCw size={13} /></button>
      </div>
      <p className="text-[12px] text-slate-500">
        {adaSaring ? `${tampil.length} dari ${daftar.length} comparison` : `${daftar.length} comparison disetujui`} · bisa dibuka, diunduh, atau dipakai jadi dasar comparison baru.
      </p>
      {!tampil.length ? (
        <div className="rounded-xl border border-slate-200 bg-white py-6 text-center">
          <p className="text-[13px] text-slate-500">Tidak ada yang cocok.</p>
          <button type="button" onClick={() => { setCari(''); setKategori(''); setBahasa(''); }} className="mt-2 text-[12.5px] font-bold text-blue-700 hover:underline">Hapus saringan</button>
        </div>
      ) : (
        <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {tampil.map(r => (
            <li key={r.id} className="flex flex-col rounded-2xl border border-slate-200 bg-white p-3.5 shadow-sm hover:border-slate-300">
              <div className="flex items-start justify-between gap-2">
                <p className="min-w-0 truncate text-[11px] font-bold uppercase tracking-wider text-slate-500">{r.kategori || 'Tanpa kategori'}</p>
                <span className="shrink-0 rounded-md bg-slate-100 px-1.5 py-0.5 text-[10.5px] font-bold text-slate-600">{r.bahasa.toUpperCase()}</span>
              </div>
              <p className="mt-1 line-clamp-2 text-[14px] font-bold leading-snug text-slate-900">{r.judul}</p>
              {r.produk.length > 0 && (
                <p className="mt-1.5 flex flex-wrap items-center gap-1 text-[12px]">
                  {r.produk.map((p, i) => (
                    <span key={i} className="inline-flex items-center gap-1">
                      {i > 0 && <span className="text-[10.5px] font-bold text-slate-400">vs</span>}
                      <span className="rounded-md border border-slate-200 bg-slate-50 px-1.5 py-0.5 font-semibold text-slate-700">{[p.merek, p.nama].filter(Boolean).join(' ')}</span>
                    </span>
                  ))}
                </p>
              )}
              <p className="mt-2 inline-flex items-center gap-1 text-[11.5px] text-slate-500">
                <BadgeCheck size={13} className="shrink-0 text-emerald-600" />
                <span className="truncate">Disetujui {r.diverifikasi_nama ?? 'Team PTS'} · {tgl(r.diverifikasi_at ?? r.created_at)}{r.dibuat_nama ? ` · oleh ${r.dibuat_nama}` : ''}</span>
              </p>
              <div className="mt-auto flex flex-wrap items-center gap-1.5 pt-3">
                <button type="button" onClick={() => buka(r)} disabled={sibuk === r.id} className={kecil}><Eye size={13} /> Buka</button>
                <button type="button" onClick={() => dasar(r)} disabled={sibuk === r.id} className={kecil} title="Salin isinya jadi Comparison baru untuk diubah (mis. produk lain / customer lain)">
                  <CopyPlus size={13} /> Pakai jadi dasar
                </button>
                <div className="ml-auto"><TombolUnduh kecil sibuk={sibuk === r.id} pilih={f => unduh(r, f)} /></div>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
