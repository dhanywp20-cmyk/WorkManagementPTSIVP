'use client';

import type { Dispatch, SetStateAction } from 'react';
import { IkonTeks } from '@/components/ui/Ikon';
import { acakKode, keInputLokal, type Pengaturan } from './kode-acara';

interface IsianKodeAcaraProps {
  lihatKode: boolean;
  form: Pengaturan;
  setForm: Dispatch<SetStateAction<Pengaturan | null>>;
  setLihatKode: Dispatch<SetStateAction<boolean>>;
}

export function IsianKodeAcara({ lihatKode, form, setForm, setLihatKode }: IsianKodeAcaraProps) {
  return (
    <>
      <div>
        <label htmlFor="kode-acara-nilai" className="block text-xs font-bold mb-1.5 text-slate-600 tracking-widest uppercase">
          Kode Acara
        </label>
        <div className="flex flex-col formulir:flex-row gap-2">
          <input
            id="kode-acara-nilai"
            type={lihatKode ? 'text' : 'password'}
            value={form.kode}
            onChange={e => setForm({ ...form, kode: e.target.value })}
            placeholder="mis. IVPEXPO2026"
            autoComplete="off"
            className="flex-1 border border-slate-200 rounded-xl px-4 py-3 text-sm font-mono tracking-wider outline-hidden focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100 transition-all"
          />
          <div className="flex gap-2">
            <button type="button" onClick={() => setLihatKode(v => !v)}
              className="px-3 py-3 rounded-xl border border-slate-200 text-xs font-bold text-slate-600 hover:bg-slate-50 transition-all whitespace-nowrap">
              {lihatKode ? '🙈 Sembunyikan' : '👁 Lihat'}
            </button>
            <button type="button" onClick={() => { setForm({ ...form, kode: acakKode() }); setLihatKode(true); }}
              className="px-3 py-3 rounded-xl border border-slate-200 text-xs font-bold text-slate-600 hover:bg-slate-50 transition-all whitespace-nowrap">
              <IkonTeks nama="🎲" />Acak
            </button>
          </div>
        </div>
        <p className="text-[11px] text-slate-500 mt-1.5">
          Minimal 6 karakter. Tombol Acak menghindari 0/O dan 1/I/L. Pasangan yang paling sering tertukar saat kode
          dibacakan lalu diketik ulang di ponsel.
        </p>
      </div>

      <div>
        <label htmlFor="kode-acara-sampai" className="block text-xs font-bold mb-1.5 text-slate-600 tracking-widest uppercase">
          Berlaku Sampai <span className="text-slate-500 normal-case tracking-normal font-medium">(opsional)</span>
        </label>
        <div className="flex flex-col formulir:flex-row gap-2">
          <input
            id="kode-acara-sampai"
            type="datetime-local"
            value={keInputLokal(form.berlakuSampai)}
            onChange={e => setForm({
              ...form,
              berlakuSampai: e.target.value ? new Date(e.target.value).toISOString() : null,
            })}
            className="flex-1 border border-slate-200 rounded-xl px-4 py-3 text-sm outline-hidden focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100 transition-all"
          />
          {form.berlakuSampai && (
            <button type="button" onClick={() => setForm({ ...form, berlakuSampai: null })}
              className="px-3 py-3 rounded-xl border border-slate-200 text-xs font-bold text-slate-600 hover:bg-slate-50 transition-all whitespace-nowrap">
              ✕ Kosongkan
            </button>
          )}
        </div>
        <p className="text-[11px] text-slate-500 mt-1.5">
          Lewat waktu ini kode ditolak walau saklarnya masih menyala. Kosong = berlaku sampai Anda mematikannya
          sendiri. Isi waktu ini agar kode tidak tetap aktif setelah acara selesai.
        </p>
      </div>
    </>
  );
}
