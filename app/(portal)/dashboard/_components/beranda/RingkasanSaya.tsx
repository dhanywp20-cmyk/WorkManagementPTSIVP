'use client';

import React, { useMemo } from 'react';
import type { KPIData } from '@/lib/kpi/dasbor';
import { hitungKinerja, type BarisKinerja } from '@/lib/kpi/kinerja-tim';
import { ringkasanSaya } from '@/lib/kpi/ringkasan-saya';
import { teksDurasi } from '@/lib/kpi/waktu-tiket';
import { modulBoleh } from '@/lib/lisensi/klien';
import type { User } from '../shared';
import type { DaftarTim } from '../widgets/daftar-tim';
import { useMingguTim } from '../widgets/minggu-tim';
import { hasMenu } from '../widgets/permissions';
import { BAYANG_UBIN, UBIN } from '../widgets/Primitives';
import { Angka } from './Grafik';
import { alamatTelat, teksTelat } from './KartuTerlambat';
import { KotakLapor } from './KotakLapor';
import { useTungguData } from './kesiapan';

const fmtTanggal = (s: string) => new Date(`${s}T00:00:00`).toLocaleDateString('id-ID', { weekday: 'short', day: 'numeric', month: 'short' });

function Butir({ label, nilai, satuan, ket, nada, onBuka }: {
  label: string; nilai: React.ReactNode; satuan?: string; ket: React.ReactNode; nada: string; onBuka?: () => void;
}) {
  return (
    <button type="button" className="bb-saya-butir" data-nada={nada} disabled={!onBuka} onClick={onBuka}>
      <span className="bb-saya-label">{label}</span>
      <span className="bb-saya-nilai"><b>{nilai}</b>{satuan && <small>{satuan}</small>}</span>
      <span className="bb-saya-ket">{ket}</span>
    </button>
  );
}

function useBarisSaya(user: User, kpi: KPIData | null, tim: DaftarTim, mulai: string, akhir: string, hariIni: string): { baris: BarisKinerja; memuat: boolean } {
  const minggu = useMingguTim(0);
  const baris = useMemo(() => {
    const saya = tim.rows.find(r => r.id === user.id) ?? { id: user.id, username: user.username, name: user.full_name, jadwal: [], tiket: [] };
    return hitungKinerja({ anggota: [saya], minggu, mingguIni: true, deret: kpi?.deret, mulai, akhir, hariIni, quiz: kpi?.quizPerAnggota }).baris[0];
  }, [user, kpi, tim, minggu, mulai, akhir, hariIni]);
  return { baris, memuat: minggu.loading };
}

export function RingkasanSaya({ user, kpi, tim, mulai, akhir, hariIni, kataPeriode, openMenu, openUrl }: {
  user: User; kpi: KPIData | null; tim: DaftarTim; mulai: string; akhir: string; hariIni: string; kataPeriode: string;
  openMenu: (key: string) => void; openUrl: (url: string, title: string) => void;
}) {
  const { baris, memuat } = useBarisSaya(user, kpi, tim, mulai, akhir, hariIni);
  useTungguData(memuat);
  const r = useMemo(() => ringkasanSaya(kpi?.deret, { username: user.username, nama: user.full_name }, mulai, akhir, hariIni), [kpi, user.username, user.full_name, mulai, akhir, hariIni]);
  const buka = (menu: string) => (hasMenu(user, menu) ? () => openMenu(menu) : undefined);
  const paling = r.terlambat.daftar[0];

  return (
    <section className={`${UBIN} bb-naik bb-saya`} style={{ boxShadow: BAYANG_UBIN }} aria-label="Ringkasan saya">
      {modulBoleh('ticket-troubleshooting') && <Butir label="Tiket saya terbuka" nada="biru" nilai={<Angka nilai={r.tiketTerbuka} />} onBuka={buka('ticket-troubleshooting')}
        ket={r.terlambat.tiket ? <em>{r.terlambat.tiket} lewat tenggat</em> : 'Semua dalam tenggat'} />}
      {modulBoleh('ticket-troubleshooting') && <Butir label={`Tiket selesai · ${kataPeriode}`} nada="hijau" nilai={<Angka nilai={r.tiketSelesai} />} onBuka={buka('ticket-troubleshooting')}
        ket={r.medianJam === null ? 'Belum ada yang diselesaikan' : `Nilai tengah ${teksDurasi(r.medianJam)}`} />}
      {modulBoleh('reminder-schedule') && <Butir label="Jadwal saya 7 hari" nada="ungu" nilai={<Angka nilai={r.jadwalPekan} />}
        onBuka={r.berikut ? () => openUrl(`/reminder-schedule?open=${r.berikut!.id}`, r.berikut!.proyek) : buka('reminder-schedule')}
        ket={r.berikut ? `${fmtTanggal(r.berikut.tanggal)} · ${r.berikut.proyek}` : 'Belum ada jadwal berikutnya'} />}
      <Butir label="Pekerjaan saya terlambat" nada="merah" nilai={<Angka nilai={r.terlambat.total} />} onBuka={paling ? () => openUrl(alamatTelat(paling), paling.proyek) : undefined}
        ket={paling ? <em>{paling.proyek} · {teksTelat(paling.hari)}</em> : 'Tidak ada pekerjaan terlambat'} />
      {modulBoleh('daily-report') && <Butir label="Daily Report minggu ini" nada="kuning" nilai={baris.terisi} satuan={`/ ${baris.hariWajib} hari`} onBuka={buka('daily-report')}
        ket={<KotakLapor hari={baris.lapor} />} />}
      {modulBoleh('learning-center') && <Butir label="Rata-rata quiz" nada="teal" nilai={baris.quiz ? baris.quiz.rata : '—'} onBuka={buka('learning-center')}
        ket={baris.quiz ? `${baris.quiz.n} quiz dikerjakan` : 'Belum ada quiz'} />}
    </section>
  );
}
