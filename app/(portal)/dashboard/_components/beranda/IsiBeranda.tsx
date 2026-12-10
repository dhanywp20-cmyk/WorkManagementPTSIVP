'use client';

import React, { useMemo, useState } from 'react';
import { useDaftarTim } from '../widgets/daftar-tim';
import { AKSEN_UTAMA, UBIN } from '../widgets/primitives';
import type { KPIData, Scope } from '@/lib/kpi-dasbor';
import type { User } from '../shared';
import { Angka, Bilah, GrafikKolom, fmtId } from './grafik';
import { KartuJadwalTim } from './KartuJadwalTim';
import { DAFTAR_PERIODE, hitungJadwal, hitungTiket, rentangPeriode, tanggalLokal, type KunciPeriode } from './periode';
import { susunBaris, tampil, type KunciWidget } from '@/lib/dasbor-widget';
import { useDasborWidget } from './useDasborWidget';
import { useSorotanModul } from './useSorotanModul';
import { KartuAngka, KepalaKartu, MERAH, gayaSel } from './kartu';
import {
  KartuNilaiSales, KartuPembelajaran, KartuProyek, KartuSumber, KartuTiketTerlama, KartuTren, KartuUnit,
  UbinMenunggu, daftarAntrean,
} from './RincianBento';

export interface OpsiBeranda {
  user: User;
  openMenu: (key: string) => void;
  panelSamping?: React.ReactNode;
  rincianAtas?: React.ReactNode;
}

type Sorotan = { kunci: string; nilai: number; teks: string; warna: string; menu: string };

/** Satu baris kisi 12 kolom. Kartu yang disembunyikan/tidak berhak dilewati, sisanya melebar proporsional
 *  (susunBaris) sehingga tidak ada kartu sempit yang kosong melompong di samping kartu lebar.
 *  --kol-md: lebar di layar sedang (2 kartu = setengah-setengah, 1 kartu = penuh). */
function Baris({ item, kelas = '' }: { item: { kunci: string; lebar: number; ada: boolean; ikut?: boolean; render: () => React.ReactNode }[]; kelas?: string }) {
  const aktif = item.filter(x => x.ada);
  if (!aktif.length) return null;
  const kol = susunBaris(aktif.map(x => ({ kunci: x.kunci, lebar: x.lebar })), 12);
  const kolMd = (k: number) => (aktif.length === 1 ? 12 : aktif.length === 2 ? 6 : k);
  return (
    <div className={`bb-baris ${kelas}`}>
      {aktif.map(x => (
        <div key={x.kunci} className={`bb-sel ${x.ikut && aktif.length > 1 ? 'bb-sel-ikut' : ''}`}
          style={{ ['--kol' as string]: kol[x.kunci], ['--kol-md' as string]: kolMd(kol[x.kunci]) } as React.CSSProperties}>
          {x.render()}
        </div>
      ))}
    </div>
  );
}

export function IsiBeranda({ kpi, loading, scope, opsi }: {
  kpi: KPIData | null; loading: boolean; scope: Scope; opsi: OpsiBeranda;
}) {
  const { user, openMenu, panelSamping, rincianAtas } = opsi;
  const [periode, setPeriode] = useState<KunciPeriode>('30');
  const [seri, setSeri] = useState<'tiket' | 'jadwal'>('tiket');
  const tim = useDaftarTim();
  const s = useSorotanModul(user);
  const w = useDasborWidget();
  const ada = (k: KunciWidget) => tampil(w, k);

  const hariIni = tanggalLokal(new Date());
  const { mulai, akhir } = useMemo(() => rentangPeriode(periode, kpi?.deret), [periode, kpi]);
  const tiket = useMemo(() => hitungTiket(kpi?.deret, mulai, akhir), [kpi, mulai, akhir]);
  const jadwal = useMemo(() => hitungJadwal(kpi?.deret, mulai, akhir, hariIni), [kpi, mulai, akhir, hariIni]);
  const antrean = daftarAntrean(kpi, s);
  const totalAntrean = antrean.reduce((n, a) => n + a.jumlah, 0);

  const belumLapor = tim.rows.filter(r => r.status === 'kosong').length;
  const terlambat = tiket.terlambat + jadwal.terlambat;
  const aktif = tiket.belum + jadwal.berjalan + jadwal.terlambat;
  const fmtRentang = (t: string, tahun = false) => new Date(`${t}T00:00:00`).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', ...(tahun ? { year: 'numeric' } : {}) });
  const kataPeriode = DAFTAR_PERIODE.find(p => p.kunci === periode)?.label.toLowerCase() ?? '';

  const sorotan: Sorotan[] = !kpi ? [] : ([
    { kunci: 'telat', nilai: terlambat, teks: 'pekerjaan terlambat', warna: MERAH, menu: 'reminder-schedule' },
    { kunci: 'tempo', nilai: kpi.reminders.dueSoon, teks: 'jadwal jatuh tempo ≤ 7 hari', warna: '#d97706', menu: 'reminder-schedule' },
    { kunci: 'putus', nilai: totalAntrean, teks: 'menunggu keputusan', warna: '#b45309', menu: antrean[0]?.menu || '' },
    { kunci: 'lapor', nilai: tim.loading || !rincianAtas ? 0 : belumLapor, teks: 'anggota belum Daily Report', warna: '#0e7490', menu: 'daily-report' },
  ] as Sorotan[]).filter(x => x.nilai > 0);

  const dataSeri = seri === 'tiket' ? tiket : jadwal;
  const akhirPekan = [0, 6].includes(new Date().getDay());
  const piket = [{ tim: 'IVP', nama: kpi?.piket.todayIVP }, { tim: 'UMP', nama: kpi?.piket.todayUMP }, { tim: 'MVI', nama: kpi?.piket.todayMvi }];
  const piketLibur = akhirPekan && !loading && piket.every(p => !p.nama);

  const adaMenunggu = s.antrean.length > 0 && ada('menunggu-keputusan');
  const adaKpi = ada('tiket-selesai') || ada('jadwal-tim') || ada('terlambat') || adaMenunggu;

  return (
    <div className="bb-dasbor">
      <div className="bb-baris-judul bb-naik">
        {ada('ringkasan') ? (
          <div className="bb-sorotan" aria-label="Perlu perhatian">
            {!kpi ? <span className="bb-kerangka w-64" aria-hidden="true" />
              : sorotan.length === 0 ? (
                <span className="bb-sorotan-aman"><i aria-hidden="true" />Semua terkendali — tidak ada hal mendesak.</span>
              ) : (
                <>
                  <span className="bb-sorotan-judul">Perlu perhatian</span>
                  {sorotan.map(x => (
                    <button key={x.kunci} type="button" className="bb-sorot" disabled={!x.menu} onClick={() => x.menu && openMenu(x.menu)}
                      style={{ ['--warna' as string]: x.warna } as React.CSSProperties}>
                      <b>{x.nilai}</b>{x.teks}
                    </button>
                  ))}
                </>
              )}
          </div>
        ) : <span />}
        <div className="bb-periode">
          <span className="text-[12px] font-medium text-slate-500 tabular-nums whitespace-nowrap">{fmtRentang(mulai)} – {fmtRentang(akhir, true)}</span>
          <div className="bb-segmen" role="group" aria-label="Periode ringkasan">
            {DAFTAR_PERIODE.map(p => (
              <button key={p.kunci} type="button" aria-pressed={p.kunci === periode} onClick={() => setPeriode(p.kunci)}>{p.label}</button>
            ))}
          </div>
        </div>
      </div>

      {adaKpi && (
        <div className="bb-kpi">
          {ada('tiket-selesai') && (
            <KartuAngka d={0} judul="Tiket selesai" nilai={tiket.selesai} satuan={`dari ${tiket.total} tiket`} kanan={`${fmtId(tiket.persen)}%`}
              onBuka={() => openMenu('ticket-troubleshooting')}>
              <Bilah persen={tiket.persen} warna={AKSEN_UTAMA} label="Tiket selesai" />
              <p className="bb-catatan">{tiket.belum} belum selesai · {kataPeriode}</p>
            </KartuAngka>
          )}
          {ada('jadwal-tim') && <KartuJadwalTim kpi={kpi} d={1} onBuka={() => openMenu('reminder-schedule')} />}
          {ada('terlambat') && (
            <KartuAngka d={2} judul="Terlambat" nilai={terlambat} satuan={`dari ${aktif} aktif`} warnaNilai={terlambat > 0 ? MERAH : undefined}
              kanan={aktif ? `${fmtId((terlambat / aktif) * 100)}%` : '—'} onBuka={() => openMenu('reminder-schedule')}>
              <Bilah persen={aktif ? (terlambat / aktif) * 100 : 0} warna={MERAH} tik label="Pekerjaan terlambat" />
              <p className="bb-catatan">{tiket.terlambat} tiket · {jadwal.terlambat} jadwal</p>
            </KartuAngka>
          )}
          {adaMenunggu && <UbinMenunggu d={3} antrean={antrean} openMenu={openMenu} />}
        </div>
      )}

      <Baris kelas="bb-baris-tinggi" item={[
        {
          kunci: 'alur-kerja', lebar: 8, ada: ada('alur-kerja'), render: () => (
            <article className={`${UBIN} bb-naik bb-sel-grafik`} style={gayaSel(4)}>
              <KepalaKartu judul="Alur kerja harian" onBuka={() => openMenu(seri === 'tiket' ? 'ticket-troubleshooting' : 'reminder-schedule')}
                sisi={
                  <div className="bb-segmen bb-segmen-kecil" role="tablist" aria-label="Data grafik">
                    <button type="button" role="tab" aria-selected={seri === 'tiket'} onClick={() => setSeri('tiket')}>Tiket</button>
                    <button type="button" role="tab" aria-selected={seri === 'jadwal'} onClick={() => setSeri('jadwal')}>Jadwal</button>
                  </div>
                } />
              <div className="flex items-end justify-between gap-3 flex-wrap mb-4">
                <div className="flex items-baseline gap-2">
                  <span className="bb-angka-besar"><Angka nilai={Math.round(dataSeri.persen * 10) / 10} desimal={1} />%</span>
                  <span className="text-[12.5px] font-semibold text-slate-500">selesai dari {dataSeri.total} {seri === 'tiket' ? 'tiket masuk' : 'jadwal'} · {kataPeriode}</span>
                </div>
                <span className="flex items-center gap-3 text-[11.5px] font-medium text-slate-500">
                  <span className="flex items-center gap-1.5"><i className="w-2.5 h-2.5 rounded-sm" style={{ background: AKSEN_UTAMA }} />Selesai</span>
                  <span className="flex items-center gap-1.5"><i className="w-2.5 h-2.5 rounded-sm bg-slate-300" />Belum</span>
                </span>
              </div>
              <GrafikKolom titik={dataSeri.titik} warna={AKSEN_UTAMA} kataTotal={seri === 'tiket' ? 'tiket masuk' : 'jadwal'}
                ringkasan={`${dataSeri.total} ${seri} dalam ${kataPeriode}, ${dataSeri.selesai} selesai`} />
            </article>
          ),
        },
        {
          kunci: 'agenda', lebar: 4, ada: !!panelSamping && ada('agenda'), ikut: true, render: () => (
            <aside className="bb-agenda bb-naik min-w-0" style={{ ['--d' as string]: 5 } as React.CSSProperties}>{panelSamping}</aside>
          ),
        },
      ]} />

      <Baris item={[
        {
          kunci: 'daily-report-tim', lebar: 8, ada: !!rincianAtas && ada('daily-report-tim'), render: () => (
            <section className="bb-sel-tim bb-naik min-w-0" style={{ ['--d' as string]: 6 } as React.CSSProperties}>{rincianAtas}</section>
          ),
        },
        {
          kunci: 'piket', lebar: 4, ada: ada('piket'), render: () => (
            <article className={`${UBIN} bb-naik bb-sel-piket`} style={gayaSel(7)}>
              <KepalaKartu judul="Piket Showroom hari ini" onBuka={() => openMenu('picket-showroom')} />
              <p className="text-[12px] font-semibold text-slate-500 -mt-1 mb-2.5">{new Date().toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long' })}</p>
              {piketLibur ? <p className="flex-1 grid place-items-center text-[12.5px] text-slate-500 py-3">Akhir pekan — tidak ada piket.</p> : (
                <div className="flex flex-col gap-1.5 flex-1">
                  {piket.map(p => (
                    <div key={p.tim} className="bb-piket-baris">
                      <span>{p.tim}</span>
                      {loading ? <i className="bb-kerangka w-20" aria-hidden="true" />
                        : p.nama ? <b title={p.nama}>{p.nama}</b> : <em>{akhirPekan ? 'Akhir pekan' : 'Belum diisi'}</em>}
                    </div>
                  ))}
                </div>
              )}
              <div className="bb-statistik-mini mt-3">
                <span><b>{kpi?.piket.weekFilled ?? 0}/{kpi?.piket.weekTotal ?? 0}</b> hari terisi minggu ini</span>
                <span><b>{kpi?.piket.kegiatanToday ?? 0}</b> tamu hari ini</span>
              </div>
            </article>
          ),
        },
      ]} />

      <Baris item={[
        { kunci: 'tren-tiket', lebar: 8, ada: ada('tren-tiket'), render: () => <KartuTren d={8} kpi={kpi} /> },
        { kunci: 'tiket-terlama', lebar: 4, ada: ada('tiket-terlama'), render: () => <KartuTiketTerlama d={9} kpi={kpi} openMenu={openMenu} /> },
      ]} />

      <Baris item={[
        { kunci: 'sumber-tiket', lebar: 8, ada: ada('sumber-tiket'), render: () => <KartuSumber d={10} kpi={kpi} openMenu={openMenu} /> },
        { kunci: 'unit-di-luar', lebar: 4, ada: !!s.unit && ada('unit-di-luar'), render: () => <KartuUnit d={11} kpi={kpi} s={s} openMenu={openMenu} /> },
      ]} />

      <Baris item={[
        { kunci: 'project-progress', lebar: 4, ada: ada('project-progress'), render: () => <KartuProyek d={12} s={s} openMenu={openMenu} /> },
        { kunci: 'nilai-sales', lebar: 4, ada: !!s.review && ada('nilai-sales'), render: () => <KartuNilaiSales d={13} s={s} openMenu={openMenu} /> },
        { kunci: 'pembelajaran', lebar: 4, ada: scope.kind === 'admin' && ada('pembelajaran'), render: () => <KartuPembelajaran d={14} kpi={kpi} s={s} openMenu={openMenu} /> },
      ]} />
    </div>
  );
}
