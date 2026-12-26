'use client';

import React from 'react';
import { labelKelompokPTS } from '@/lib/kelompok/inti';
import type { RingkasPiket } from '@/lib/kpi/dasbor';
import { Kartu } from './Kartu';

function KalimatPiket({ piket }: { piket: RingkasPiket }) {
  const akhirPekan = !piket.minggu.some(h => h.hariIni);
  if (akhirPekan) return <>Akhir pekan. Tidak ada piket.</>;
  if (piket.libur) return <>Hari libur. Tidak ada piket.</>;
  if (!piket.hariIni) return <>Petugas hari ini belum diisi.</>;
  return <><b className="font-extrabold">{piket.hariIni.nama}</b>, {labelKelompokPTS(piket.hariIni.tim) || piket.hariIni.tim}</>;
}

export function KartuPiket({ d, kol, piket, gagal, onBuka }: { d: number; kol?: number; piket: RingkasPiket | null; gagal: boolean; onBuka: () => void }) {
  return (
    <Kartu judul="Piket Showroom" d={d} kol={kol} aksen="kuning" kelas="bb-sel-piket" onBuka={onBuka}
      sisi={<span className="text-[11px] font-semibold text-slate-500">{new Date().toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'short' })}</span>}
      kalimat={piket && !gagal ? <KalimatPiket piket={piket} /> : undefined}>
      {gagal ? <p className="flex-1 grid place-items-center text-[12.5px] text-slate-500 py-3">Jadwal piket belum dapat dimuat.</p>
        : !piket ? <span className="bb-kerangka w-full flex-1" aria-hidden="true" /> : (
          <>
            <ul className="flex flex-col gap-1.5 flex-1">
              {piket.minggu.map(h => (
                <li key={h.tanggal} className="bb-piket-baris" data-hari-ini={h.hariIni || undefined} aria-current={h.hariIni ? 'date' : undefined}>
                  <span>{h.label}</span>
                  {h.nama ? <b title={h.nama}>{h.nama}</b> : <em>{h.libur ? 'Libur' : 'Belum diisi'}</em>}
                </li>
              ))}
            </ul>
            <p className="bb-catatan mt-3">{piket.weekFilled} dari {piket.weekTotal} hari terisi · {piket.kegiatanToday} tamu hari ini</p>
          </>
        )}
    </Kartu>
  );
}
