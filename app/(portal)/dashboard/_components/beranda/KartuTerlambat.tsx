'use client';

import React from 'react';
import type { PekerjaanTelat, RingkasTerlambat } from '@/lib/kpi/terlambat';
import { Ikon } from '@/components/ui/Ikon';
import { Kartu, Kosong } from './Kartu';
import { Wajah } from './PapanPekan';

const BARIS_MAKS = 20;
const BARIS_HP = 5;
const RUPA = { tiket: { ikon: '🎫', label: 'Tiket' }, jadwal: { ikon: '📅', label: 'Jadwal' } } as const;

export const alamatTelat = (p: PekerjaanTelat) => (p.jenis === 'tiket' ? `/ticketing?open=${p.id}` : `/reminder-schedule?open=${p.id}`);
export const teksTelat = (hari: number) => (hari < 1 ? 'hari ini' : `${hari} hari`);

export function KartuTerlambat({ d, judul, data, openMenu, openUrl }: {
  d: number; judul: string; data: RingkasTerlambat; openMenu: (key: string) => void; openUrl: (url: string, title: string) => void;
}) {
  const menu = data.tiket > data.jadwal ? 'ticket-troubleshooting' : 'reminder-schedule';
  const sisa = data.total - BARIS_MAKS;
  const sisaHp = data.total - BARIS_HP;
  return (
    <Kartu judul={judul} d={d} kelas="bd-kartu-telat" onBuka={() => openMenu(menu)}
      sisi={<span className="bd-telat-jumlah" title={`${data.tiket} tiket dan ${data.jadwal} jadwal`}><b>{data.total}</b> dari {data.aktif} aktif</span>}>
      {data.total === 0 ? <Kosong teks="Semua pekerjaan masih dalam tenggat." /> : (
        <ul className="bd-telat">
          {data.daftar.slice(0, BARIS_MAKS).map((p, i) => (
            <li key={`${p.jenis}-${p.id}`} data-luar-hp={i >= BARIS_HP || undefined}>
              <button type="button" onClick={() => openUrl(alamatTelat(p), p.proyek)} title={`${RUPA[p.jenis].label} ${p.proyek}, ${p.pic || 'belum di-assign'}`}>
                <span className="bd-telat-ikon" data-jenis={p.jenis}><Ikon nama={RUPA[p.jenis].ikon} ukuran={16} /></span>
                <span className="bd-telat-nama"><b>{p.proyek}</b><small>{RUPA[p.jenis].label}, {p.pic || 'belum di-assign'}</small></span>
                <strong>{teksTelat(p.hari)}</strong>
                <Wajah nama={p.pic} />
              </button>
            </li>
          ))}
          {sisa > 0 && <li data-luar-hp><button type="button" className="bd-tautan" onClick={() => openMenu(menu)}>+{sisa} pekerjaan lainnya</button></li>}
          {sisaHp > 0 && <li data-khusus-hp><button type="button" className="bd-tautan" onClick={() => openMenu(menu)}>+{sisaHp} pekerjaan lainnya</button></li>}
        </ul>
      )}
    </Kartu>
  );
}
