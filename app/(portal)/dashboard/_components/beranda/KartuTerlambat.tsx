'use client';

import React from 'react';
import type { PekerjaanTelat, RingkasTerlambat } from '@/lib/kpi/terlambat';
import { Bilah, fmtId } from './Grafik';
import { KartuAngka, MERAH } from './Kartu';

const BARIS_MAKS = 2;

export const alamatTelat = (p: PekerjaanTelat) => (p.jenis === 'tiket' ? `/ticketing?open=${p.id}` : `/reminder-schedule?open=${p.id}`);
export const teksTelat = (hari: number) => (hari < 1 ? 'hari ini' : `${hari} hari`);

export function KartuTerlambat({ d, kol, judul, data, openMenu, openUrl }: {
  d: number; kol?: number; judul: string; data: RingkasTerlambat; openMenu: (key: string) => void; openUrl: (url: string, title: string) => void;
}) {
  const persen = data.aktif ? (data.total / data.aktif) * 100 : 0;
  const menu = data.tiket > data.jadwal ? 'ticket-troubleshooting' : 'reminder-schedule';
  const sisa = data.total - BARIS_MAKS;
  return (
    <KartuAngka d={d} kol={kol} aksen="merah" judul={judul} nilai={data.total} satuan={`dari ${data.aktif} aktif`}
      warnaNilai={data.total > 0 ? MERAH : undefined} kanan={data.aktif ? `${fmtId(persen)}%` : '—'} onBuka={() => openMenu(menu)}>
      <Bilah persen={persen} warna={MERAH} tik label="Pekerjaan terlambat" />
      {data.total === 0 ? <p className="bb-catatan">Semua pekerjaan masih dalam tenggat</p> : (
        <div className="mt-2 flex flex-col">
          {data.daftar.slice(0, BARIS_MAKS).map(p => (
            <button key={`${p.jenis}-${p.id}`} type="button" className="bb-antre bb-antre-rapat" onClick={() => openUrl(alamatTelat(p), p.proyek)}
              title={`${p.jenis === 'tiket' ? 'Tiket' : 'Jadwal'} ${p.proyek} · ${p.pic || 'Belum di-assign'}`}>
              <span className="truncate">{p.proyek}</span>
              <b className="bb-antre-merah">{teksTelat(p.hari)}</b>
            </button>
          ))}
          <p className="bb-catatan">{data.tiket} tiket · {data.jadwal} jadwal{sisa > 0 && ` · ${sisa} lainnya`}</p>
        </div>
      )}
    </KartuAngka>
  );
}
