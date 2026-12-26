'use client';

import React from 'react';
import type { BarisAntrean } from './useSorotanModul';
import { modulBoleh } from '@/lib/lisensi/klien';

const URUTAN = ['terlambat', 'tiket', 'jadwal', 'jatuh-tempo', 'desain', 'note', 'revisi-note', 'banding', 'koreksi', 'akun', 'lapor'];

export function susunTindak(antrean: BarisAntrean[], tambahan: { terlambat: number; jatuhTempo: number; belumLapor: number }): BarisAntrean[] {
  const ekstra: BarisAntrean[] = [
    { kunci: 'terlambat', label: 'Pekerjaan terlambat', jumlah: tambahan.terlambat, menu: 'reminder-schedule', mendesak: true },
    { kunci: 'jatuh-tempo', label: 'Jadwal tim jatuh tempo 7 hari', jumlah: tambahan.jatuhTempo, menu: 'reminder-schedule' },
    { kunci: 'lapor', label: 'Anggota tanpa Daily Report', jumlah: tambahan.belumLapor, menu: 'daily-report' },
  ];
  const posisi = (k: string) => (URUTAN.indexOf(k) + 1 || URUTAN.length + 1);
  return [...antrean, ...ekstra.filter(e => e.jumlah > 0)].filter(e => !e.menu || modulBoleh(e.menu)).sort((a, b) => posisi(a.kunci) - posisi(b.kunci));
}

export const bukaAntrean = (a: BarisAntrean, openMenu: (key: string) => void, openUrl: (url: string, title: string) => void) => {
  if (a.url) openUrl(a.url, a.label);
  else if (a.menu) openMenu(a.menu);
};

export function BarisTindak({ item, openMenu, openUrl }: {
  item: BarisAntrean[] | null; openMenu: (key: string) => void; openUrl: (url: string, title: string) => void;
}) {
  if (!item) return <span className="bb-kerangka w-64" aria-hidden="true" />;
  const ada = item.filter(a => a.jumlah > 0);
  const kosong = item.filter(a => a.jumlah === 0);
  return (
    <div className="bb-tindak" role="group" aria-label="Perlu ditindak">
      <span className="bb-tindak-judul">Perlu ditindak</span>
      {ada.map(a => (
        <button key={a.kunci} type="button" className="bb-tindak-item" data-nada={a.mendesak ? 'merah' : 'kuning'}
          disabled={!a.menu && !a.url} onClick={() => bukaAntrean(a, openMenu, openUrl)} title={`Buka ${a.label}`}>
          <i aria-hidden="true" />
          <span>{a.label}</span>
          <b>{a.jumlah}</b>
          {a.detail && <em>{a.detail}</em>}
        </button>
      ))}
      {kosong.length > 0 && (
        <span className="bb-tindak-sisa" title={kosong.map(a => a.label).join(' · ')}>
          ✓ {ada.length ? `${kosong.length} menu lain tanpa antrean` : 'Semua menu tanpa antrean'}
        </span>
      )}
      {ada.length === 0 && kosong.length === 0 && <span className="bb-tindak-sisa">✓ Tidak ada hal mendesak</span>}
    </div>
  );
}
