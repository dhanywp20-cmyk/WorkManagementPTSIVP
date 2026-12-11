'use client';

import React from 'react';
import type { AcaraMinggu, HariMinggu } from '@/lib/jadwal-minggu-sales';
import { Ikon } from '@/components/shared/Ikon';

interface IsiProps { hari: HariMinggu[]; hariIni: string; loading: boolean }

const TD = 'h-[42px] px-3 align-middle whitespace-nowrap';
const TH = 'h-9 px-3 text-left align-middle whitespace-nowrap text-[11px] font-semibold uppercase tracking-wide text-slate-500';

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

export function TabelJadwalMinggu({ hari, hariIni, loading }: IsiProps) {
  return (
    <table className="bb-jm-tabel w-full table-fixed border-collapse text-[12.5px]">
      <thead className="bg-slate-50 border-y border-slate-100">
        <tr>
          <th className={`${TH} w-[72px] !pl-5`}>Hari</th><th className={`${TH} w-[60px]`}>Jam</th><th className={`${TH} w-[22%]`}>Customer</th>
          <th className={`${TH} w-[15%]`}>Kegiatan</th><th className={`${TH} w-[20%]`}>Lokasi</th><th className={TH}>Tim PTS</th>
          <th className={`${TH} w-[96px] !pr-5 text-right`}>Status</th>
        </tr>
      </thead>
      <tbody>
        {hari.flatMap(h => {
          const kini = h.tanggal === hariIni;
          const sorot = kini ? 'bg-teal-50' : '';
          const sel = (n: number) => (
            <td rowSpan={n} className={`${TD} !pl-5 font-bold ${kini ? 'text-teal-800 shadow-[inset_3px_0_0_#0d9488]' : 'text-slate-500'}`} title={kini ? 'Hari ini' : undefined}>{h.label}</td>
          );
          if (h.acara.length === 0) {
            return [(
              <tr key={h.tanggal} className={`border-t border-slate-100 first:border-t-0 ${sorot}`}>
                {sel(1)}
                <td colSpan={6} className={`${TD} !pr-5 text-slate-400`}>{loading ? '…' : 'Tidak ada jadwal'}</td>
              </tr>
            )];
          }
          return h.acara.map((a, i) => (
            <tr key={a.kunci} className={`border-t border-slate-100 ${i === 0 ? 'first:border-t-0' : ''} ${sorot}`}>
              {i === 0 && sel(h.acara.length)}
              <td className={`${TD} font-semibold tabular-nums text-slate-900`}>{a.jam || '—'}</td>
              <td className={TD}><span className="block truncate font-semibold text-slate-900" title={a.customer}>{a.customer}</span></td>
              <td className={TD}><span className="block truncate text-slate-500" title={a.kegiatan}>{a.kegiatan}</span></td>
              <td className={TD}><Lokasi a={a} /></td>
              <td className={TD}><Tim a={a} /></td>
              <td className={`${TD} !pr-5 text-right`}><Status selesai={a.selesai} /></td>
            </tr>
          ));
        })}
      </tbody>
    </table>
  );
}

export function DaftarJadwalHp({ hari, hariIni, loading }: IsiProps) {
  return (
    <ul className="bb-jm-hp border-t border-slate-100 divide-y divide-slate-100 text-[12.5px]">
      {hari.map(h => {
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
