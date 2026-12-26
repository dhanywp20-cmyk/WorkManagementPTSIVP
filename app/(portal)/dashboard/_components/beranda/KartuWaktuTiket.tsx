'use client';

import React from 'react';
import { teksDurasi, type WaktuTiket } from '@/lib/kpi/waktu-tiket';
import { fmtId } from './Grafik';
import { Kartu, Kosong } from './Kartu';

function Perubahan({ kini, lalu }: { kini: number; lalu: number }) {
  const beda = kini - lalu;
  if (Math.abs(beda) < 0.5) return <>setara dengan periode sebelumnya</>;
  return <span className={beda < 0 ? 'text-emerald-700' : 'text-red-600'}>{teksDurasi(Math.abs(beda))} lebih {beda < 0 ? 'cepat' : 'lama'} dari periode sebelumnya</span>;
}

export function KartuWaktuTiket({ d, waktu, lalu, kataPeriode, onBuka }: {
  d: number; waktu: WaktuTiket; lalu: WaktuTiket | null; kataPeriode: string; onBuka: () => void;
}) {
  const puncak = Math.max(1, ...waktu.sebaran.map(s => s.jumlah));
  return (
    <Kartu judul="Waktu penyelesaian tiket" d={d} onBuka={onBuka}
      sisi={<span className="text-[11px] font-semibold text-slate-500">{kataPeriode}</span>}>
      {waktu.median === null ? <Kosong teks="Belum ada tiket yang diselesaikan pada periode ini." /> : (
        <>
          <div className="flex items-baseline gap-x-2 gap-y-1 flex-wrap">
            <span className="bb-angka-besar">{teksDurasi(waktu.median)}</span>
            <span className="text-[12.5px] font-semibold text-slate-500">nilai tengah {waktu.selesai} tiket</span>
          </div>
          {lalu?.median != null && <p className="bb-catatan"><Perubahan kini={waktu.median} lalu={lalu.median} /></p>}
          <ul className="bb-sebaran" aria-label="Sebaran waktu penyelesaian">
            {waktu.sebaran.map(s => (
              <li key={s.label}>
                <span>{s.label}</span>
                <i aria-hidden="true"><i style={{ width: `${(s.jumlah / puncak) * 100}%`, background: s.warna }} /></i>
                <b>{s.jumlah}</b>
              </li>
            ))}
          </ul>
          <div className="bb-statistik-mini mt-auto">
            <span><b>{fmtId(waktu.persenTepat ?? 0, 0)}%</b> tepat waktu</span>
            <span><b>{waktu.hariIni}</b> selesai hari ini</span>
            {waktu.tanpaCatatan > 0 && <span title="Tiket selesai tanpa catatan aktivitas, tidak ikut dihitung"><b>{waktu.tanpaCatatan}</b> tanpa catatan waktu</span>}
          </div>
        </>
      )}
    </Kartu>
  );
}
