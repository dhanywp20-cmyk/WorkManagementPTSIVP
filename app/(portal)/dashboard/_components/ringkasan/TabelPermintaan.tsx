'use client';

import React from 'react';
import { fmtTanggal, hitungNada, type BarisPermintaan, type JenisPermintaan, type Nada } from '@/lib/ringkasan-sales';
import { UBIN, BAYANG_UBIN, LABEL_UBIN } from '@/components/shared/ubin';

export const WARNA_NADA: Record<Nada, { bg: string; teks: string; label: string }> = {
  telat: { bg: '#fee2e2', teks: '#991b1b', label: 'terlambat' },
  tunggu: { bg: '#fef3c7', teks: '#92400e', label: 'menunggu' },
  proses: { bg: '#dbeafe', teks: '#1e40af', label: 'proses' },
  selesai: { bg: '#dcfce7', teks: '#166534', label: 'selesai' },
};

export const MENU_JENIS: Record<JenisPermintaan, string> = {
  jadwal: 'reminder-schedule',
  desain: 'request-design-project',
  review: 'form-bast',
  tiket: 'ticket-troubleshooting',
};

const MAKS_BARIS = 8;

export function TabelPermintaan({ daftar, loading, kataPeriode, openMenu }: {
  daftar: BarisPermintaan[]; loading: boolean; kataPeriode: string; openMenu: (key: string) => void;
}) {
  const nada = hitungNada(daftar);
  const tampil = daftar.slice(0, MAKS_BARIS);
  return (
    <section className={`${UBIN} !p-0`} style={{ boxShadow: BAYANG_UBIN }} aria-busy={loading}>
      <div className="flex items-center justify-between gap-2 flex-wrap px-4 pt-3.5 pb-2.5">
        <div className="min-w-0">
          <h2 className={LABEL_UBIN}>Status permintaan saya</h2>
          <p className="text-[11.5px] text-slate-500 mt-0.5">Yang belum selesai + yang selesai {kataPeriode}</p>
        </div>
        <div className="flex gap-1.5 flex-wrap">
          {(['telat', 'tunggu', 'proses'] as Nada[]).filter(n => nada[n] > 0).map(n => (
            <span key={n} className="rounded-full px-2.5 py-0.5 text-[11.5px] font-semibold" style={{ background: WARNA_NADA[n].bg, color: WARNA_NADA[n].teks }}>
              {nada[n]} {WARNA_NADA[n].label}
            </span>
          ))}
        </div>
      </div>
      {loading ? (
        <p className="px-4 pb-4 text-[12.5px] text-slate-500">Memuat permintaan…</p>
      ) : tampil.length === 0 ? (
        <p className="px-4 pb-4 text-[12.5px] text-slate-500">Belum ada permintaan {kataPeriode}.</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-[12.5px] border-separate border-spacing-0">
            <caption className="sr-only">Status permintaan saya {kataPeriode}</caption>
            <thead>
              <tr className="text-left text-[11px] uppercase tracking-wide text-slate-500">
                <th scope="col" className="font-semibold px-4 py-2 bg-slate-50 border-y border-slate-100 w-[34%]">Customer / jenis</th>
                <th scope="col" className="font-semibold px-3 py-2 bg-slate-50 border-y border-slate-100 w-[20%]">Status</th>
                <th scope="col" className="font-semibold px-3 py-2 bg-slate-50 border-y border-slate-100 w-[14%]">PIC</th>
                <th scope="col" className="font-semibold px-3 py-2 bg-slate-50 border-y border-slate-100 w-[10%]">Tanggal</th>
                <th scope="col" className="font-semibold px-4 py-2 bg-slate-50 border-y border-slate-100">Langkah berikutnya</th>
              </tr>
            </thead>
            <tbody>
              {tampil.map(b => {
                const w = WARNA_NADA[b.nada];
                return (
                  <tr key={b.kunci} className="align-middle hover:bg-slate-50 cursor-pointer" onClick={() => openMenu(MENU_JENIS[b.jenis])}>
                    <th scope="row" className="text-left font-normal px-4 py-2 border-b border-slate-100">
                      <span className="block font-semibold text-slate-900 truncate max-w-[260px]">{b.customer}</span>
                      <span className="block text-[11.5px] text-slate-500 truncate max-w-[260px]">{b.ket}</span>
                    </th>
                    <td className="px-3 py-2 border-b border-slate-100">
                      <span className="inline-block rounded-md px-2 py-0.5 text-[11.5px] font-semibold whitespace-nowrap" style={{ background: w.bg, color: w.teks }}>
                        {b.nada === 'selesai' ? '✓' : '●'} {b.status}
                      </span>
                    </td>
                    <td className="px-3 py-2 border-b border-slate-100 text-slate-700 truncate max-w-[120px]">{b.pic}</td>
                    <td className="px-3 py-2 border-b border-slate-100 text-slate-700 whitespace-nowrap">{fmtTanggal(b.tanggal)}</td>
                    <td className={`px-4 py-2 border-b border-slate-100 ${b.nada === 'telat' ? 'font-semibold' : 'text-slate-700'}`} style={b.nada === 'telat' ? { color: w.teks } : undefined}>
                      <button type="button" className="text-left hover:underline underline-offset-2" onClick={e => { e.stopPropagation(); openMenu(MENU_JENIS[b.jenis]); }}>
                        {b.langkah}
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
      {daftar.length > MAKS_BARIS && (
        <p className="px-4 py-2 text-[11.5px] text-slate-500 border-t border-slate-100">
          {daftar.length - MAKS_BARIS} permintaan lain · buka menu masing-masing untuk melihat semua
        </p>
      )}
    </section>
  );
}
