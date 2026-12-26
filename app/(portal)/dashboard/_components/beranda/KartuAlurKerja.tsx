'use client';

import React, { useState } from 'react';
import { modulBoleh } from '@/lib/lisensi/klien';
import { AKSEN_UTAMA } from '../widgets/Primitives';
import { Angka, GrafikKolom } from './Grafik';
import { Kartu } from './Kartu';
import type { HasilJadwal, HasilTiket } from './periode';

type Seri = 'tiket' | 'jadwal';

export function BedaPeriode({ kini, lalu, satuan }: { kini: number; lalu: number; satuan: string }) {
  const beda = kini - lalu;
  return (
    <span title={`Periode sebelumnya: ${lalu} ${satuan}`}>
      {beda === 0 ? 'sama dengan periode sebelumnya' : `${beda > 0 ? 'naik' : 'turun'} ${Math.abs(beda)} dari periode sebelumnya`}
    </span>
  );
}

export function KartuAlurKerja({ d, kol, tiket, jadwal, lalu, kataPeriode, openMenu }: {
  d: number; kol?: number; tiket: HasilTiket; jadwal: HasilJadwal; lalu: { tiket: HasilTiket; jadwal: HasilJadwal } | null; kataPeriode: string; openMenu: (key: string) => void;
}) {
  const [seri, setSeri] = useState<Seri>(modulBoleh('ticket-troubleshooting') ? 'tiket' : 'jadwal');
  const data = seri === 'tiket' ? tiket : jadwal;
  const satuan = seri === 'tiket' ? 'tiket masuk' : 'jadwal';
  return (
    <Kartu judul="Alur kerja" d={d} kol={kol} aksen="ungu" kelas="bb-sel-grafik" onBuka={() => openMenu(seri === 'tiket' ? 'ticket-troubleshooting' : 'reminder-schedule')}
      sisi={
        <div className="bb-segmen bb-segmen-kecil" role="tablist" aria-label="Data grafik">
          {modulBoleh('ticket-troubleshooting') && <button type="button" role="tab" aria-selected={seri === 'tiket'} onClick={() => setSeri('tiket')}>Tiket</button>}
          {modulBoleh('reminder-schedule') && <button type="button" role="tab" aria-selected={seri === 'jadwal'} onClick={() => setSeri('jadwal')}>Jadwal</button>}
        </div>
      }>
      <div className="flex items-end justify-between gap-3 flex-wrap mb-4">
        <div className="flex items-baseline gap-x-2 gap-y-1 flex-wrap">
          <span className="bb-angka-besar"><Angka nilai={Math.round(data.persen * 10) / 10} desimal={1} />%</span>
          <span className="text-[12px] font-semibold text-slate-500">
            selesai dari {data.total} {satuan}{lalu && <>, <BedaPeriode kini={data.total} lalu={lalu[seri].total} satuan={satuan} /></>}
          </span>
        </div>
        <span className="flex items-center gap-3 text-[11px] font-medium text-slate-500">
          <span className="flex items-center gap-1.5"><i className="w-2.5 h-2.5 rounded-sm" style={{ background: AKSEN_UTAMA }} />Selesai</span>
          <span className="flex items-center gap-1.5"><i className="w-2.5 h-2.5 rounded-sm bg-slate-300" />Belum</span>
        </span>
      </div>
      <GrafikKolom titik={data.titik} warna={AKSEN_UTAMA} kataTotal={satuan} ringkasan={`${data.total} ${seri} dalam ${kataPeriode}, ${data.selesai} selesai`} />
    </Kartu>
  );
}
