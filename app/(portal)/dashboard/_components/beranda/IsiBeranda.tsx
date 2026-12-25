'use client';

import React, { useMemo, useState } from 'react';
import { useDaftarTim } from '../widgets/daftar-tim';
import { AKSEN_UTAMA, BAYANG_UBIN, LABEL_UBIN, UBIN } from '../widgets/Primitives';
import type { KPIData, Scope } from '@/lib/kpi/dasbor';
import type { User } from '../shared';
import {
  KartuNilaiSales, KartuPembelajaran, KartuProyek, KartuSumber, KartuTiketTerlama, KartuTren, KartuUnit,
  UbinMenunggu, daftarAntrean,
} from './RincianBento';
import { useSorotanModul } from './useSorotanModul';
import { BarisTindak, susunTindak } from './BarisTindak';
import { Angka, Bilah, GrafikKolom, IkonPanah, fmtId } from './Grafik';
import { KartuJadwalTim } from './KartuJadwalTim';
import { IsiKartuDesain } from './IsiKartuDesain';
import { hitungDesain } from './desain';
import { KartuKinerjaTim } from './KartuKinerjaTim';
import { hasMenu } from '../widgets/permissions';
import { hasFullAccess } from '@/lib/pengguna/wewenang';
import { modulBoleh } from '@/lib/lisensi/klien';
import { DAFTAR_PERIODE, hitungJadwal, hitungTiket, rentangPeriode, tanggalLokal, type KunciPeriode } from './periode';
import { susunBaris, tampil, type KunciWidget } from '@/lib/pengaturan/dasbor-widget';
import { useDasborWidget } from './useDasborWidget';
import { useTungguData } from './kesiapan';

const MERAH = '#dc2626';
const KARTU = `${UBIN} bb-naik`;

export interface OpsiBeranda {
  user: User;
  openMenu: (key: string) => void;
  panelSamping?: React.ReactNode;
  rincianAtas?: React.ReactNode;
}

function Baris({ item }: { item: { kunci: string; lebar: number; lebarMd?: number; ada: boolean; aksen: string; render: () => React.ReactNode }[] }) {
  const aktif = item.filter(x => x.ada);
  if (!aktif.length) return null;
  const kol = susunBaris(aktif.map(x => ({ kunci: x.kunci, lebar: x.lebar })), 12);
  const kolMd = (k: number) => (aktif.length === 1 ? 12 : aktif.length === 2 || aktif.length === 4 ? 6 : k);
  return (
    <div className="bb-baris">
      {aktif.map(x => (
        <div key={x.kunci} className="bb-sel" data-aksen={x.aksen}
          style={{ ['--kol' as string]: kol[x.kunci], ['--kol-md' as string]: x.lebarMd ?? kolMd(kol[x.kunci]) } as React.CSSProperties}>
          {x.render()}
        </div>
      ))}
    </div>
  );
}

const urutan = (d: number, kol?: number) => ({ boxShadow: BAYANG_UBIN, ['--d' as string]: d, ...(kol ? { ['--kol' as string]: kol } : {}) }) as React.CSSProperties;

function KepalaKartu({ judul, sisi, onBuka }: { judul: string; sisi?: React.ReactNode; onBuka?: () => void }) {
  return (
    <header className="flex items-center gap-2 min-h-[22px] mb-2">
      <h3 className={`${LABEL_UBIN} flex-1 truncate`}>{judul}</h3>
      {sisi}
      {onBuka && (
        <button type="button" onClick={onBuka} aria-label={`Buka ${judul}`} title={`Buka ${judul}`}
          className="w-6 h-6 -mr-1 rounded-md grid place-items-center text-slate-500 hover:bg-slate-100 hover:text-slate-900 transition-colors">
          <IkonPanah />
        </button>
      )}
    </header>
  );
}

function KartuAngka({ d, kol, aksen, judul, nilai, satuan, kanan, warnaNilai, onBuka, children }: {
  d: number; kol?: number; aksen?: string; judul: string; nilai: number; satuan?: string; kanan?: React.ReactNode; warnaNilai?: string; onBuka: () => void; children: React.ReactNode;
}) {
  return (
    <article className={`${KARTU} bb-sel-angka`} data-aksen={aksen} style={urutan(d, kol)}>
      <KepalaKartu judul={judul} onBuka={onBuka} />
      <div className="flex items-baseline gap-1.5 min-w-0">
        <span className="text-[30px] font-black leading-none tabular-nums" style={{ letterSpacing: '-0.03em', color: warnaNilai ?? '#0f172a' }}><Angka nilai={nilai} /></span>
        {satuan && <span className="text-[12px] font-semibold text-slate-500 truncate">{satuan}</span>}
        {kanan && <span className="ml-auto text-[13px] font-bold text-slate-700 tabular-nums shrink-0">{kanan}</span>}
      </div>
      <div className="mt-3">{children}</div>
    </article>
  );
}

export function IsiBeranda({ kpi, loading: sedangMuat, scope, opsi }: {
  kpi: KPIData | null; loading: boolean; scope: Scope; opsi: OpsiBeranda;
}) {
  const { user, openMenu, panelSamping, rincianAtas } = opsi;
  const [periode, setPeriode] = useState<KunciPeriode>('30');
  const [seri, setSeri] = useState<'tiket' | 'jadwal'>(modulBoleh('ticket-troubleshooting') ? 'tiket' : 'jadwal');
  const tim = useDaftarTim();
  const w = useDasborWidget();
  const s = useSorotanModul(user);
  const loading = sedangMuat && !kpi;
  useTungguData(loading, 'kpi');
  useTungguData(s.loading);
  useTungguData(tim.loading);
  const bolehDesain = modulBoleh('request-design-project') && (hasFullAccess(user) || hasMenu(user, 'request-design-project'));
  const ada = (k: KunciWidget) => tampil(w, k) && (k !== 'request-design' || bolehDesain);
  const adaDailyReport = !!rincianAtas && ada('daily-report-tim');
  const adaKinerja = !!rincianAtas && ada('kinerja-tim');

  const hariIni = tanggalLokal(new Date());
  const { mulai, akhir } = useMemo(() => rentangPeriode(periode, kpi?.deret), [periode, kpi]);
  const tiket = useMemo(() => hitungTiket(kpi?.deret, mulai, akhir), [kpi, mulai, akhir]);
  const jadwal = useMemo(() => hitungJadwal(kpi?.deret, mulai, akhir, hariIni), [kpi, mulai, akhir, hariIni]);

  const desain = useMemo(() => hitungDesain(s.desain, periode === 'semua' ? '' : mulai, akhir), [s.desain, periode, mulai, akhir]);

  const belumLapor = tim.rows.filter(r => r.status === 'kosong').length;
  const terlambat = tiket.terlambat + jadwal.terlambat;
  const aktif = tiket.belum + jadwal.berjalan + jadwal.terlambat;
  const fmtRentang = (s: string, tahun = false) => new Date(`${s}T00:00:00`).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', ...(tahun ? { year: 'numeric' } : {}) });
  const kataPeriode = DAFTAR_PERIODE.find(p => p.kunci === periode)?.label.toLowerCase() ?? '';

  const tindak = loading || s.loading ? null : susunTindak(s.antrean, {
    terlambat: ada('terlambat') ? 0 : terlambat,
    jatuhTempo: kpi?.reminders.dueSoon ?? 0,
    belumLapor: adaDailyReport || tim.loading ? 0 : belumLapor,
  });

  const antrean = daftarAntrean(s);
  const dataSeri = seri === 'tiket' ? tiket : jadwal;
  const akhirPekan = [0, 6].includes(new Date().getDay());
  const piket = [{ tim: 'IVP', nama: kpi?.piket.todayIVP }, { tim: 'UMP', nama: kpi?.piket.todayUMP }, { tim: 'MVI', nama: kpi?.piket.todayMvi }];
  const piketLibur = akhirPekan && !loading && piket.every(p => !p.nama);
  const kol = susunBaris(([
    { kunci: 'request-design', lebar: 2 }, { kunci: 'jadwal-tim', lebar: 2 }, { kunci: 'terlambat', lebar: 2 },
    { kunci: 'alur-kerja', lebar: 4 }, { kunci: 'piket', lebar: 2 },
  ] as { kunci: KunciWidget; lebar: number }[]).filter(x => ada(x.kunci)), 6);
  const adaKiri = Object.keys(kol).length > 0;

  return (
    <div className="bb-beranda">
      <div className="bb-baris-judul bb-naik">
        {ada('ringkasan') ? <BarisTindak item={tindak} openMenu={openMenu} />
          : <span />}
        <div className="bb-periode">
          <span className="text-[12px] font-medium text-slate-500 tabular-nums whitespace-nowrap">{fmtRentang(mulai)} – {fmtRentang(akhir, true)}</span>
          <div className="bb-segmen" role="group" aria-label="Periode ringkasan">
            {DAFTAR_PERIODE.map(p => (
              <button key={p.kunci} type="button" aria-pressed={p.kunci === periode} onClick={() => setPeriode(p.kunci)}>{p.label}</button>
            ))}
          </div>
        </div>
      </div>

      <div className="bb-utama">
        {adaKiri && <div className="bb-kiri">
          {ada('request-design') && <KartuAngka d={0} kol={kol['request-design']} aksen="utama" judul="Request Design Project" nilai={desain.selesai} satuan={`dari ${desain.total} selesai`} kanan={desain.total ? `${fmtId(desain.persen)}%` : '—'}
            onBuka={() => openMenu('request-design-project')}>
            <IsiKartuDesain desain={desain} loading={s.loading} gagal={!s.desain} onBuka={() => openMenu('request-design-project')} />
          </KartuAngka>}

          {ada('jadwal-tim') && <KartuJadwalTim kpi={kpi} d={1} kol={kol['jadwal-tim']} onBuka={() => openMenu('reminder-schedule')} />}

          {ada('terlambat') && <KartuAngka d={2} kol={kol.terlambat} aksen="merah" judul="Terlambat" nilai={terlambat} satuan={`dari ${aktif} aktif`} warnaNilai={terlambat > 0 ? MERAH : undefined}
            kanan={aktif ? `${fmtId((terlambat / aktif) * 100)}%` : '—'} onBuka={() => openMenu('reminder-schedule')}>
            <Bilah persen={aktif ? (terlambat / aktif) * 100 : 0} warna={MERAH} tik label="Pekerjaan terlambat" />
            <p className="bb-catatan">{tiket.terlambat} tiket · {jadwal.terlambat} jadwal</p>
          </KartuAngka>}

          {ada('alur-kerja') && <article className={`${KARTU} bb-sel-grafik`} data-aksen="ungu" style={urutan(3, kol['alur-kerja'])}>
            <KepalaKartu judul="Alur kerja" onBuka={() => openMenu(seri === 'tiket' ? 'ticket-troubleshooting' : 'reminder-schedule')}
              sisi={
                <div className="bb-segmen bb-segmen-kecil" role="tablist" aria-label="Data grafik">
                  {modulBoleh('ticket-troubleshooting') && <button type="button" role="tab" aria-selected={seri === 'tiket'} onClick={() => setSeri('tiket')}>Tiket</button>}
                  {modulBoleh('reminder-schedule') && <button type="button" role="tab" aria-selected={seri === 'jadwal'} onClick={() => setSeri('jadwal')}>Jadwal</button>}
                </div>
              } />
            <div className="flex items-end justify-between gap-3 flex-wrap mb-4">
              <div className="flex items-baseline gap-2">
                <span className="text-[26px] font-black leading-none tabular-nums text-slate-900" style={{ letterSpacing: '-0.03em' }}><Angka nilai={Math.round(dataSeri.persen * 10) / 10} desimal={1} />%</span>
                <span className="text-[12px] font-semibold text-slate-500">selesai dari {dataSeri.total} {seri === 'tiket' ? 'tiket masuk' : 'jadwal'}</span>
              </div>
              <span className="flex items-center gap-3 text-[11px] font-medium text-slate-500">
                <span className="flex items-center gap-1.5"><i className="w-2.5 h-2.5 rounded-sm" style={{ background: AKSEN_UTAMA }} />Selesai</span>
                <span className="flex items-center gap-1.5"><i className="w-2.5 h-2.5 rounded-sm bg-slate-300" />Belum</span>
              </span>
            </div>
            <GrafikKolom titik={dataSeri.titik} warna={AKSEN_UTAMA} kataTotal={seri === 'tiket' ? 'tiket masuk' : 'jadwal'}
              ringkasan={`${dataSeri.total} ${seri} dalam ${kataPeriode}, ${dataSeri.selesai} selesai`} />
          </article>}

          {ada('piket') && <article className={`${KARTU} bb-sel-piket`} data-aksen="kuning" style={urutan(4, kol.piket)}>
            <KepalaKartu judul="Piket Showroom" onBuka={() => openMenu('picket-showroom')} />
            <p className="text-[12px] font-semibold text-slate-500 -mt-1 mb-2.5">{new Date().toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long' })}</p>
            {piketLibur ? <p className="flex-1 grid place-items-center text-[12.5px] text-slate-500 py-3">Akhir pekan. Tidak ada piket.</p> : <div className="flex flex-col gap-1.5 flex-1">
              {piket.map(p => (
                <div key={p.tim} className="bb-piket-baris">
                  <span>{p.tim}</span>
                  {loading ? <i className="bb-kerangka w-20" aria-hidden="true" />
                    : p.nama ? <b title={p.nama}>{p.nama}</b> : <em>{akhirPekan ? 'Akhir pekan' : 'Belum diisi'}</em>}
                </div>
              ))}
            </div>}
            <p className="bb-catatan mt-3">{kpi?.piket.weekFilled ?? 0} dari {kpi?.piket.weekTotal ?? 0} hari terisi · {kpi?.piket.kegiatanToday ?? 0} tamu hari ini</p>
          </article>}
        </div>}

        {panelSamping && ada('agenda') && <aside className="bb-samping bb-naik" data-aksen="utama" style={{ ['--d' as string]: 2 } as React.CSSProperties}>{panelSamping}</aside>}
      </div>

      <div className="bb-bawah">
        <Baris item={[
          { kunci: 'daily-report-tim', lebar: 3, lebarMd: 12, aksen: 'hijau', ada: adaDailyReport, render: () => <div className="bb-naik bb-lapor-tim" style={{ ['--d' as string]: 5 } as React.CSSProperties}>{rincianAtas}</div> },
          {
            kunci: 'kinerja-tim', lebar: 9, lebarMd: 12, aksen: 'utama', ada: adaKinerja,
            render: () => <KartuKinerjaTim d={6} kpi={kpi} tim={tim} scope={scope} mulai={mulai} akhir={akhir} hariIni={hariIni} kataPeriode={kataPeriode}
              onBuka={() => openMenu(hasMenu(user, 'kpi-team') ? 'kpi-team' : 'daily-report')} />,
          },
        ]} />
        <Baris item={[
          { kunci: 'tren-tiket', lebar: 8, aksen: 'utama', ada: ada('tren-tiket'), render: () => <KartuTren d={5} kpi={kpi} /> },
          { kunci: 'tiket-terlama', lebar: 4, aksen: 'merah', ada: ada('tiket-terlama'), render: () => <KartuTiketTerlama d={6} kpi={kpi} openMenu={openMenu} /> },
        ]} />
        <Baris item={[
          { kunci: 'sumber-tiket', lebar: 8, aksen: 'ungu', ada: ada('sumber-tiket'), render: () => <KartuSumber d={7} kpi={kpi} openMenu={openMenu} /> },
          { kunci: 'unit-di-luar', lebar: 4, aksen: 'kuning', ada: !!s.unit && ada('unit-di-luar'), render: () => <KartuUnit d={8} kpi={kpi} s={s} openMenu={openMenu} /> },
        ]} />
        <Baris item={[
          { kunci: 'menunggu-keputusan', lebar: 3, aksen: 'kuning', ada: antrean.length > 0 && ada('menunggu-keputusan'), render: () => <UbinMenunggu d={9} antrean={antrean} openMenu={openMenu} /> },
          { kunci: 'project-progress', lebar: 3, aksen: 'hijau', ada: ada('project-progress'), render: () => <KartuProyek d={10} s={s} openMenu={openMenu} /> },
          { kunci: 'nilai-sales', lebar: 3, aksen: 'utama', ada: !!s.review && ada('nilai-sales'), render: () => <KartuNilaiSales d={11} s={s} openMenu={openMenu} /> },
          { kunci: 'pembelajaran', lebar: 3, aksen: 'hijau', ada: scope.kind === 'admin' && ada('pembelajaran'), render: () => <KartuPembelajaran d={12} kpi={kpi} s={s} openMenu={openMenu} /> },
        ]} />
      </div>
    </div>
  );
}
