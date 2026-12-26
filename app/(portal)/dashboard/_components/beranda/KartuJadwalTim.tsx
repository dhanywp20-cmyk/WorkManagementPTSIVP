'use client';

import React from 'react';
import { AKSEN_UTAMA } from '../widgets/Primitives';
import type { KPIData } from '@/lib/kpi/dasbor';
import { Angka } from './Grafik';
import { Kartu } from './Kartu';

const BARIS_MAKS = 2;

export const inisial = (n: string) => n.trim().split(/\s+/).slice(0, 2).map(s => s[0]?.toUpperCase()).join('');

export function warnaOrang(n: string) {
  const h = [...n].reduce((a, c) => (a * 31 + c.charCodeAt(0)) % 360, 7);
  return { background: `hsl(${h} 70% 92%)`, color: `hsl(${h} 55% 32%)` };
}

function BebanMini({ beban }: { beban: NonNullable<KPIData['bebanHari']> }) {
  const puncak = Math.max(1, ...beban.map(b => b.jumlah));
  return (
    <div className="bb-beban" role="img" aria-label={`Jadwal 5 hari ke depan: ${beban.map(b => `${b.label} ${b.jumlah}`).join(', ')}`}>
      {beban.map(b => (
        <span key={b.kunci} title={`${b.label}: ${b.jumlah} jadwal`}>
          <i style={{ height: `${Math.max(3, (b.jumlah / puncak) * 22)}px`, background: b.jumlah ? AKSEN_UTAMA : '#e2e8f0' }} />
          <small>{b.label.charAt(0)}</small>
        </span>
      ))}
    </div>
  );
}

export function KartuJadwalTim({ kpi, d, kol, onBuka, openUrl }: {
  kpi: KPIData | null; d: number; kol?: number; onBuka: () => void; openUrl: (url: string, title: string) => void;
}) {
  const jadwal = kpi?.jadwalDekat;
  const judul = jadwal && !jadwal.hariIni ? 'Jadwal tim berikutnya' : 'Jadwal tim hari ini';
  const keterangan = !jadwal ? 'mendatang' : jadwal.hariIni ? `${jadwal.selesai} selesai` : jadwal.label;
  const tampil = jadwal?.daftar.slice(0, BARIS_MAKS) ?? [];
  const sisa = (jadwal?.total ?? 0) - tampil.length;
  return (
    <Kartu judul={judul} d={d} kol={kol} kelas="bb-sel-angka" onBuka={onBuka}>
      <div className="flex items-end gap-1.5 min-w-0">
        <span className="bb-angka-besar"><Angka nilai={jadwal?.total ?? 0} /></span>
        <span className="flex-1 min-w-0 text-[11.5px] font-semibold leading-[14px] text-slate-500"><span className="block">jadwal</span><span className="block truncate" title={keterangan}>{keterangan}</span></span>
        {(kpi?.bebanHari?.length ?? 0) > 0 && <BebanMini beban={kpi?.bebanHari ?? []} />}
      </div>
      <ul className="mt-2 flex flex-col">
        {tampil.map(j => (
          <li key={j.id} className={`bb-jadwal ${j.selesai ? 'bb-jadwal-selesai' : ''}`}>
            <time>{j.jam || '—'}</time>
            <button type="button" className="bb-jadwal-buka min-w-0 flex-1" title={`${j.proyek} · ${j.kategori}`} onClick={() => openUrl(`/reminder-schedule?open=${j.id}`, j.proyek)}><b>{j.proyek}</b></button>
            <span className="bb-orang" title={j.pic} style={warnaOrang(j.pic)} aria-label={j.pic}>{inisial(j.pic) || '?'}</span>
          </li>
        ))}
        {!jadwal && <li className="bb-catatan">Belum ada jadwal terdekat</li>}
        {sisa > 0 && (
          <li><button type="button" onClick={onBuka} className="text-[11.5px] font-semibold hover:underline mt-1" style={{ color: AKSEN_UTAMA }}>+{sisa} jadwal lainnya</button></li>
        )}
      </ul>
    </Kartu>
  );
}
