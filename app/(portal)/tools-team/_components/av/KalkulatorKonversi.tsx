'use client';
import { useState } from 'react';
import { Check, Copy, Search } from 'lucide-react';
import { Ikon } from '@/components/ui/Ikon';
import { fKonversi, GRUP_KONVERSI, konversi, teksAwg, type GrupKonversi } from '@/lib/av/hitung/konversi';
import { useIsi } from '../bersama/berkas/RuangBerkas';
import { kelasInput, TipBantuan } from '../bersama/Ui';

function KartuKonversi({ g, cari }: { g: GrupKonversi; cari: string }) {
  const [isi, setIsi] = useIsi<{ n: number; u: string }>(`konversi.${g.k}`, g.awal);
  const [teks, setTeks] = useState<string | null>(null);
  const [tersalin, setTersalin] = useState<string | null>(null);
  const hasil = konversi(g, isi.n, isi.u);
  const tampil = (k: string, n: number) => (k === 'awg' ? `${fKonversi(n)} · AWG ${teksAwg(n)}` : fKonversi(n));
  const salin = async (k: string, t: string) => {
    try { await navigator.clipboard.writeText(t); setTersalin(k); setTimeout(() => setTersalin(null), 1500); } catch { setTersalin(null); }
  };
  const cocok = !cari || `${g.judul} ${g.satuan.map(s => s.l).join(' ')}`.toLowerCase().includes(cari);
  if (!cocok) return null;
  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-4" aria-label={`Konversi ${g.judul}`}>
      <h2 className="mb-3 flex items-center gap-2 text-[13px] font-bold text-slate-800">
        <span className="grid h-7 w-7 place-items-center rounded-lg bg-blue-50"><Ikon nama={g.ikon} ukuran={15} /></span>
        {g.judul}<TipBantuan teks={g.ket} label={g.judul} />
      </h2>
      <div className="grid grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)] gap-2">
        <input type="number" inputMode="decimal" step="any" aria-label={`Nilai ${g.judul}`} value={teks ?? String(isi.n)} className={kelasInput}
          onChange={e => {
            setTeks(e.target.value);
            const v = parseFloat(e.target.value.replace(',', '.'));
            if (Number.isFinite(v)) setIsi(x => ({ ...x, n: v }));
          }} onBlur={() => setTeks(null)} />
        <select aria-label={`Satuan asal ${g.judul}`} value={isi.u} onChange={e => setIsi(x => ({ ...x, u: e.target.value }))} className={kelasInput}>
          {g.satuan.map(s => <option key={s.k} value={s.k}>{s.l}</option>)}
        </select>
      </div>
      <ul className="mt-3 divide-y divide-slate-100 rounded-xl border border-slate-100">
        {hasil.filter(r => r.k !== isi.u).map(r => (
          <li key={r.k} className="flex items-center gap-2 px-3 py-1.5">
            <span className="min-w-0 flex-1 truncate text-[12.5px] text-slate-600">{r.l}</span>
            <span className="text-[14px] font-bold tabular-nums text-slate-900">{tampil(r.k, r.nilai)}</span>
            <button type="button" onClick={() => void salin(r.k, `${fKonversi(r.nilai)} ${r.l}`)} aria-label={`Salin nilai ${r.l}`} title="Salin"
              className="grid h-6 w-6 place-items-center rounded-md text-slate-400 hover:bg-slate-100 hover:text-slate-700">
              {tersalin === r.k ? <Check size={13} className="text-emerald-600" /> : <Copy size={13} />}
            </button>
          </li>
        ))}
      </ul>
      <button type="button" onClick={() => setIsi(g.awal)} className="mt-2 text-[11.5px] font-semibold text-slate-500 hover:text-slate-800">Kembalikan contoh</button>
    </section>
  );
}

export function KalkulatorKonversi() {
  const [cari, setCari] = useState('');
  const q = cari.trim().toLowerCase();
  return (
    <div className="space-y-3">
      <label className="relative block max-w-sm">
        <Search size={15} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" aria-hidden="true" />
        <input value={cari} onChange={e => setCari(e.target.value)} placeholder="Cari satuan: nits, AWG, dBu, BTU..." aria-label="Cari konversi" className={`${kelasInput} pl-9`} />
      </label>
      <div className="grid gap-3 md:grid-cols-2 2xl:grid-cols-3 items-start">
        {GRUP_KONVERSI.map(g => <KartuKonversi key={g.k} g={g} cari={q} />)}
      </div>
    </div>
  );
}
