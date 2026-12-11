'use client';

import React, { useMemo, useState } from 'react';
import { PERIODE_SALES, batasPeriode, hitungKpiSales, susunPermintaan, type KunciPeriodeSales } from '@/lib/ringkasan-sales';
import type { User } from '../shared';
import { hasMenu } from '../widgets/permissions';
import { QuickActionChip } from '../widgets/primitives';
import { tanggalWIB } from '../widgets/daftar-tim';
import { useSumberSales } from './useSumberSales';
import { TabelPermintaan } from './TabelPermintaan';
import { JadwalMingguSales } from './JadwalMingguSales';

function KartuAngka({ warna, judul, nilai, rincian }: { warna: string; judul: string; nilai: number; rincian: string }) {
  return (
    <div className="rounded-xl bg-white border border-slate-200/80 px-3.5 py-2.5 flex items-center justify-between gap-3 min-w-0">
      <div className="min-w-0">
        <div className="text-[12px] font-bold truncate" style={{ color: warna }}>{judul}</div>
        <div className="text-[11.5px] text-slate-500 truncate">{rincian}</div>
      </div>
      <div className="text-2xl font-black tabular-nums text-slate-900">{nilai}</div>
    </div>
  );
}

export function RingkasanSales({ user, openMenu }: { user: User; openMenu: (key: string) => void }) {
  const [periode, setPeriode] = useState<KunciPeriodeSales>('30');
  const { loading, galat, sumber } = useSumberSales(user);
  const hariIni = tanggalWIB();
  const batas = batasPeriode(periode, hariIni);
  const kpi = useMemo(() => hitungKpiSales(sumber, batas), [sumber, batas]);
  const daftar = useMemo(() => susunPermintaan(sumber, batas, hariIni), [sumber, batas, hariIni]);
  const kataPeriode = periode === 'semua' ? 'dari semua data' : `${periode} hari terakhir`;
  const boleh = {
    jadwal: hasMenu(user, 'reminder-schedule'),
    desain: hasMenu(user, 'request-design-project'),
    review: hasMenu(user, 'form-bast'),
    tiket: hasMenu(user, 'ticket-troubleshooting'),
    progres: hasMenu(user, 'project-progress'),
  };

  const aksi = (
    <div className="flex flex-wrap gap-2">
      {boleh.jadwal && <QuickActionChip label="Request Schedule" icon="🗓️" warna="#0891b2" onClick={() => openMenu('reminder-schedule')} />}
      {boleh.desain && <QuickActionChip label="Design Project" icon="🏗️" warna="#7c3aed" onClick={() => openMenu('request-design-project')} />}
      {boleh.tiket && <QuickActionChip label="Buat Ticket" icon="🎫" warna="#e11d48" onClick={() => openMenu('ticket-troubleshooting')} />}
      {boleh.review && <QuickActionChip label="Form Review" icon="⭐" warna="#475569" onClick={() => openMenu('form-bast')} />}
      {boleh.progres && <QuickActionChip label="Project Progress" icon="📊" warna="#0d9488" onClick={() => openMenu('project-progress')} />}
    </div>
  );

  return (
    <div className="flex flex-col gap-3 bb-naik">
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <p className="text-[12.5px] text-slate-600 font-medium">
          {galat ? 'Sebagian data gagal dimuat, coba muat ulang halaman.' : `Angka ringkasan dihitung ${kataPeriode}.`}
        </p>
        <div className="inline-flex gap-1 rounded-xl bg-white border border-slate-200 p-1" role="group" aria-label="Pilih periode">
          {PERIODE_SALES.map(p => (
            <button key={p.kunci} type="button" aria-pressed={p.kunci === periode} onClick={() => setPeriode(p.kunci)}
              className={`rounded-lg px-3 py-1 text-[12px] font-semibold transition-colors ${p.kunci === periode ? 'bg-slate-900 text-white' : 'text-slate-600 hover:bg-slate-100'}`}>
              {p.label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5">
        {boleh.jadwal && <KartuAngka warna="#0e7490" judul="Request Schedule" nilai={kpi.jadwal.total} rincian={`Aktif ${kpi.jadwal.aktif} · Selesai ${kpi.jadwal.selesai}`} />}
        {boleh.desain && <KartuAngka warna="#6d28d9" judul="Design Project" nilai={kpi.desain.total} rincian={`Pending ${kpi.desain.pending} · Proses ${kpi.desain.proses} · Selesai ${kpi.desain.selesai}`} />}
        {boleh.review && <KartuAngka warna="#475569" judul="Form Review/BAST" nilai={kpi.review.total} rincian={`Demo ${kpi.review.demo} · BAST ${kpi.review.bast}`} />}
        {boleh.tiket && <KartuAngka warna="#be123c" judul="Ticket" nilai={kpi.tiket.total} rincian={`Aktif ${kpi.tiket.aktif} · Solved ${kpi.tiket.selesai}`} />}
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] gap-3 items-start">
        <TabelPermintaan daftar={daftar} loading={loading} kataPeriode={kataPeriode} openMenu={openMenu} />
        {boleh.jadwal ? <JadwalMingguSales jadwal={sumber.jadwal} hariIni={hariIni} loading={loading} aksi={aksi} />
          : <div className="rounded-2xl bg-white border border-slate-200/80 p-4">{aksi}</div>}
      </div>
    </div>
  );
}
