'use client';

import React from 'react';
import type { AcaraMinggu, HariMinggu } from '@/lib/jadwal/minggu-sales';
import { Ikon } from '@/components/ui/Ikon';

interface IsiProps { hari: HariMinggu[]; hariIni: string; loading: boolean }

const namaTim = (a: AcaraMinggu) => (a.tim.length ? a.tim.join(', ') : 'Belum ditugaskan');
const judulTim = (a: AcaraMinggu) => [...a.tim, ...a.installer.map(n => `Installer: ${n}`)].join(', ') || undefined;

function Status({ selesai }: { selesai: boolean }) {
  return selesai
    ? <span className="inline-flex items-center rounded-full bg-green-50 px-2 py-0.5 text-[11px] font-semibold text-green-700 ring-1 ring-green-200">Selesai</span>
    : <span className="inline-flex items-center rounded-full bg-sky-50 px-2 py-0.5 text-[11px] font-semibold text-sky-700 ring-1 ring-sky-200">Terjadwal</span>;
}

function Tim({ a }: { a: AcaraMinggu }) {
  return (
    <span className="flex items-center gap-1.5 min-w-0 text-slate-700" title={judulTim(a)}>
      <Ikon nama="👥" ukuran={13} className="shrink-0 text-slate-400" />
      <span className="truncate">
        {namaTim(a)}
        {a.installer.length > 0 && <span className="text-slate-500"> · Installer: {a.installer.join(', ')}</span>}
      </span>
    </span>
  );
}

function Lokasi({ a }: { a: AcaraMinggu }) {
  return (
    <span className="flex items-center gap-1.5 min-w-0 text-slate-700" title={a.alamat || undefined}>
      <Ikon nama="📍" ukuran={13} className="shrink-0 text-slate-400" />
      <span className="truncate">{a.lokasi || 'Lokasi belum diisi'}</span>
    </span>
  );
}

function KartuAcara({ a }: { a: AcaraMinggu }) {
  return (
    <div className={`grid gap-0.5 min-w-0 rounded-[10px] border border-slate-200 border-l-[3px] bg-white px-2.5 py-2 ${a.selesai ? 'border-l-green-500' : 'border-l-sky-500'}`}>
      <div className="flex items-center justify-between gap-1.5">
        <span className="font-bold tabular-nums text-slate-900">{a.jam || '—'}</span>
        <Status selesai={a.selesai} />
      </div>
      <p className="font-bold leading-snug text-slate-900 line-clamp-2" title={a.customer}>{a.customer}</p>
      <p className="text-[12px] text-slate-500 truncate" title={a.kegiatan}>{a.kegiatan}</p>
      <Lokasi a={a} />
      <Tim a={a} />
    </div>
  );
}

export function KalenderMinggu({ hari, hariIni, loading }: IsiProps) {
  return (
    <div className="bb-jm-kalender border-t border-slate-100" style={{ gridTemplateColumns: `repeat(${hari.length}, minmax(0, 1fr))` }}>
      {hari.map((h, i) => {
        const kini = h.tanggal === hariIni;
        const [nama, tgl] = h.label.split(' ');
        return (
          <div key={h.tanggal} className={`min-w-0 flex flex-col ${i > 0 ? 'border-l border-slate-100' : ''} ${kini ? 'bg-teal-50' : ''}`}>
            <div className={`flex items-baseline gap-1.5 px-3 py-2.5 border-b border-slate-100 ${kini ? 'shadow-[inset_0_3px_0_#0d9488]' : ''}`}>
              <span className={`text-[11px] font-bold uppercase tracking-wide ${kini ? 'text-teal-700' : 'text-slate-500'}`}>{nama}</span>
              <span className={`text-[18px] font-extrabold leading-none ${kini ? 'text-teal-800' : 'text-slate-900'}`}>{tgl}</span>
              {kini && <span className="ml-auto text-[10.5px] font-bold text-teal-700">Hari ini</span>}
            </div>
            <div className="flex-1 grid content-start gap-2 p-2.5 min-h-[112px] text-[12.5px]">
              {h.acara.length === 0
                ? <span className="px-0.5 py-1 text-[12px] text-slate-300">{loading ? '…' : 'Tidak ada jadwal'}</span>
                : h.acara.map(a => <KartuAcara key={a.kunci} a={a} />)}
            </div>
          </div>
        );
      })}
    </div>
  );
}

export function DaftarJadwalHp({ hari, hariIni, loading }: IsiProps) {
  const tampil = hari.filter(h => h.acara.length > 0 || h.tanggal === hariIni);
  return (
    <ul className="bb-jm-hp border-t border-slate-100 divide-y divide-slate-100 text-[12.5px]">
      {tampil.length === 0 && <li className="px-5 py-3 text-slate-400">{loading ? '…' : 'Tidak ada jadwal pada minggu ini'}</li>}
      {tampil.map(h => {
        const kini = h.tanggal === hariIni;
        return (
          <li key={h.tanggal} className={`grid grid-cols-[56px_minmax(0,1fr)] gap-x-3 px-5 py-2.5 ${kini ? 'bg-teal-50 shadow-[inset_3px_0_0_#0d9488]' : ''}`}>
            <span className={`font-bold ${kini ? 'text-teal-800' : 'text-slate-500'}`}>
              {h.label}
              {kini && <span className="block text-[10.5px] text-teal-700">Hari ini</span>}
            </span>
            <div className="min-w-0 space-y-2.5">
              {h.acara.length === 0 && <p className="text-slate-400">{loading ? '…' : 'Tidak ada jadwal'}</p>}
              {h.acara.map(a => (
                <div key={a.kunci} className="space-y-0.5 min-w-0">
                  <p className="flex items-center gap-2">
                    <span className="font-semibold tabular-nums text-slate-900">{a.jam || '—'}</span>
                    <Status selesai={a.selesai} />
                  </p>
                  <p className="font-semibold text-slate-900 truncate">{a.customer}</p>
                  <p className="text-slate-500 truncate">{a.kegiatan}</p>
                  <Lokasi a={a} />
                  <Tim a={a} />
                </div>
              ))}
            </div>
          </li>
        );
      })}
    </ul>
  );
}
