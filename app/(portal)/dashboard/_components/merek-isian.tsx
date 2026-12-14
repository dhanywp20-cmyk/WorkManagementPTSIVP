'use client';
import { Keterangan } from '@/components/shared/Keterangan';
import React, { useRef } from 'react';
import { angkaTembus, MEREK_BAWAAN, type JenisBerkasMerek } from '@/lib/merek/inti';

export function Kepala({ judul, catatan }: { judul: string; catatan: string }) {
  return (
    <div className="px-4 py-3 border-b border-slate-100 bg-slate-50">
      <h3 className="font-bold text-slate-800 text-sm">{judul}</h3>
      <p className="text-slate-500 text-xs mt-0.5">{catatan}</p>
    </div>
  );
}

export function Label({ children }: { children: React.ReactNode }) {
  return <span className="block text-[11px] font-bold tracking-widest uppercase text-slate-500">{children}</span>;
}

export function KotakLogo({ url, a, b, tembus, sisi }: { url: string; a?: string; b?: string; tembus?: boolean; sisi: number }) {
  return (
    <div className="rounded-xl flex items-center justify-center shrink-0 overflow-hidden"
      style={{ width: sisi, height: sisi,
        background: url ? (tembus ? 'rgba(255,255,255,0.92)' : '#ffffff')
                        : (tembus ? 'rgba(255,255,255,0.15)' : `linear-gradient(135deg, ${a}, ${b})`),
        border: url && !tembus ? '1px solid rgba(15,23,42,0.08)' : undefined }}>
      {url
        // eslint-disable-next-line @next/next/no-img-element
        ? <img src={url} alt="" className="w-full h-full object-contain p-[11%]" />
        : <svg aria-hidden="true" className="text-white" style={{ width: sisi * 0.52, height: sisi * 0.52 }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
           <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" /></svg>}
    </div>
  );
}

export function Unggah({ label, jenis, nilai, sedang, keterangan, labelHapus = 'Kembalikan ke bawaan', onBerkas, onHapus }: {
  label: string; jenis: JenisBerkasMerek; nilai: string; sedang: boolean;
  keterangan: string; labelHapus?: string; onBerkas: (f: File) => void; onHapus: () => void;
}) {
  const input = useRef<HTMLInputElement>(null);
  const bawaan = (jenis === 'latar' && nilai === MEREK_BAWAAN.gambarLatar)
    || (jenis === 'latarDasbor' && nilai === MEREK_BAWAAN.gambarLatarDasbor)
    || (jenis === 'latarMatte' && nilai === MEREK_BAWAAN.gambarLatarMatte);
  return (
    <div>
      <Label>{label}</Label>
      <div className="mt-1.5 flex items-center gap-3">
        <div className={`rounded-xl border border-slate-200 bg-slate-50 flex items-center justify-center overflow-hidden shrink-0 ${jenis === 'logo' ? 'w-14 h-14' : 'w-24 h-14'}`}>
          {nilai
            // eslint-disable-next-line @next/next/no-img-element
            ? <img src={nilai} alt="" className="w-full h-full object-contain" />
            : <span className="text-[11px] text-slate-500 font-bold">kosong</span>}
        </div>
        <div className="flex flex-wrap gap-2">
          <input ref={input} type="file" accept="image/*" className="hidden" aria-label={`Unggah ${label}`}
            onChange={e => { const f = e.target.files?.[0]; if (f) onBerkas(f); e.target.value = ''; }} />
          <button type="button" onClick={() => input.current?.click()} disabled={sedang}
            className="px-3.5 py-2 rounded-xl text-xs font-bold border border-slate-200 text-slate-700 hover:bg-slate-50 transition-all disabled:opacity-50">
            {sedang ? 'Mengunggah…' : nilai && !bawaan ? 'Ganti berkas' : 'Pilih berkas'}
          </button>
          {nilai && !bawaan && (
            <button type="button" onClick={onHapus} disabled={sedang}
              className="px-3.5 py-2 rounded-xl text-xs font-bold text-slate-500 hover:text-rose-600 transition-all disabled:opacity-50">
              {labelHapus}
            </button>
          )}
        </div>
      </div>
      <p className="text-[11px] text-slate-500 mt-1.5 leading-relaxed">{keterangan}</p>
    </div>
  );
}

export function Isian({ label, nilai, bawaan, onChange }: {
  label: string; nilai: string; bawaan: string; onChange: (v: string) => void;
}) {
  return (
    <div>
      <Label>{label}</Label>
      <input value={nilai} onChange={e => onChange(e.target.value)} placeholder={bawaan}
        className="mt-1.5 w-full border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm outline-hidden focus:border-slate-400 bg-white" />
    </div>
  );
}

export function SubJudul({ children }: { children: React.ReactNode }) {
  return <h4 className="text-xs font-bold text-slate-700 pt-1 border-t border-slate-100">{children}</h4>;
}

export function Area({ label, nilai, bawaan, baris, catatan, onChange }: {
  label: string; nilai: string; bawaan: string; baris: number; catatan: string; onChange: (v: string) => void;
}) {
  return (
    <div>
      <Label>{label}</Label>
      <textarea value={nilai} onChange={e => onChange(e.target.value)} placeholder={bawaan} rows={baris} aria-label={label}
        className="mt-1.5 w-full border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm outline-hidden focus:border-slate-400 bg-white resize-y" />
      <p className="text-[11px] text-slate-500 mt-1 leading-relaxed">{catatan}</p>
    </div>
  );
}

export function Warna({ label, nilai, onChange }: { label: string; nilai: string; onChange: (v: string) => void }) {
  return (
    <div>
      <Label>{label}</Label>
      <div className="mt-1.5 flex gap-2">
        <input type="color" value={/^#[0-9a-f]{6}$/i.test(nilai) ? nilai : '#000000'}
          onChange={e => onChange(e.target.value)} aria-label={label}
          className="w-11 h-10 rounded-xl border border-slate-200 bg-white p-1 cursor-pointer shrink-0" />
        <input value={nilai} onChange={e => onChange(e.target.value)} placeholder="#e11d48"
          className="flex-1 min-w-0 border border-slate-200 rounded-xl px-3 py-2.5 text-sm font-mono outline-hidden focus:border-slate-400 bg-white" />
      </div>
    </div>
  );
}

export function Geser({ label, nilai, bawaan, catatan, onChange }: {
  label: string; nilai: string; bawaan: number; catatan: string; onChange: (v: string) => void;
}) {
  const angka = angkaTembus(nilai, bawaan);
  return (
    <div>
      <Label>{label} <span className="text-slate-500 font-mono">{angka.toFixed(2)}</span></Label>
      <input type="range" min={0} max={1} step={0.02} value={angka} aria-label={label}
        onChange={e => onChange(e.target.value)}
        className="mt-2.5 w-full accent-slate-700 cursor-pointer" />
      <p className="text-[11px] text-slate-500 mt-1 leading-relaxed">{catatan}</p>
    </div>
  );
}

export function Pilihan({ label, nilai, opsi, keterangan, onChange }: {
  label: string; nilai: string; opsi: readonly (readonly [string, string])[]; keterangan?: string; onChange: (v: string) => void;
}) {
  return (
    <div>
      <span className="block text-[11px] font-bold text-slate-600 mb-1">{label}</span>
      <div className="flex flex-wrap gap-2" role="radiogroup" aria-label={label}>
        {opsi.map(([v, l]) => (
          <button key={v} type="button" role="radio" aria-checked={nilai === v} onClick={() => onChange(v)}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold border ${nilai === v ? 'bg-slate-900 text-white border-slate-900' : 'bg-white text-slate-600 border-slate-300'}`}>
            {l}
          </button>
        ))}
      </div>
      {keterangan && <Keterangan className="ml-1">{keterangan}</Keterangan>}
    </div>
  );
}
