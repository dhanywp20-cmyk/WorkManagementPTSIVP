'use client';

import React, { useMemo, useState } from 'react';
import { useDaftarTim } from '../widgets/daftar-tim';
import type { KPIData, Scope } from '@/lib/kpi/dasbor';
import type { User } from '../shared';
import {
  KartuNilaiSales, KartuPembelajaran, KartuProyek, KartuSumber, KartuTiketTerlama, KartuTren, KartuUnit,
  UbinMenunggu, daftarAntrean,
} from './RincianBento';
import { useSorotanModul } from './useSorotanModul';
import { BarisTindak, susunTindak } from './BarisTindak';
import { fmtId } from './Grafik';
import { KartuAngka } from './Kartu';
import { BedaPeriode, KartuAlurKerja } from './KartuAlurKerja';
import { KartuPiket } from './KartuPiket';
import { KartuTerlambat } from './KartuTerlambat';
import { KartuWaktuTiket } from './KartuWaktuTiket';
import { RingkasanSaya } from './RingkasanSaya';
import { KartuJadwalTim } from './KartuJadwalTim';
import { IsiKartuDesain } from './IsiKartuDesain';
import { hitungDesain } from './desain';
import { KartuKinerjaTim } from './KartuKinerjaTim';
import { hasMenu } from '../widgets/permissions';
import { hasFullAccess } from '@/lib/pengguna/wewenang';
import { modulBoleh } from '@/lib/lisensi/klien';
import { pekerjaanTerlambat } from '@/lib/kpi/terlambat';
import { hitungWaktuTiket } from '@/lib/kpi/waktu-tiket';
import { PesanGagal } from '@/components/ui/PesanGagal';
import { DAFTAR_PERIODE, hitungJadwal, hitungTiket, periodeSebelumnya, rentangPeriode, tanggalLokal, type KunciPeriode } from './periode';
import { susunBaris, tampil, type KunciWidget } from '@/lib/pengaturan/dasbor-widget';
import { useDasborWidget } from './useDasborWidget';
import { useTungguData } from './kesiapan';

export interface OpsiBeranda {
  user: User;
  openMenu: (key: string) => void;
  openUrl: (url: string, title: string) => void;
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

export function IsiBeranda({ kpi, loading: sedangMuat, scope, gagal, muatUlang, opsi }: {
  kpi: KPIData | null; loading: boolean; scope: Scope; gagal: string[]; muatUlang: () => void; opsi: OpsiBeranda;
}) {
  const { user, openMenu, openUrl, panelSamping, rincianAtas } = opsi;
  const [periode, setPeriode] = useState<KunciPeriode>('30');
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
  const waktu = useMemo(() => hitungWaktuTiket(kpi?.deret, mulai, akhir, hariIni), [kpi, mulai, akhir, hariIni]);
  const desain = useMemo(() => hitungDesain(s.desain, periode === 'semua' ? '' : mulai, akhir), [s.desain, periode, mulai, akhir]);
  const lalu = useMemo(() => {
    const p = periodeSebelumnya(periode, kpi?.deret);
    return p && {
      tiket: hitungTiket(kpi?.deret, p.mulai, p.akhir), jadwal: hitungJadwal(kpi?.deret, p.mulai, p.akhir, hariIni),
      waktu: hitungWaktuTiket(kpi?.deret, p.mulai, p.akhir, hariIni), desain: hitungDesain(s.desain, p.mulai, p.akhir),
    };
  }, [periode, kpi, s.desain, hariIni]);
  const telat = useMemo(() => pekerjaanTerlambat(kpi?.deret, hariIni), [kpi, hariIni]);

  const anggota = scope.kind !== 'admin' && (user.role ?? '').toLowerCase() === 'team';
  const adaSaya = anggota && ada('ringkasan-saya');
  const belumLapor = tim.hariKerja ? tim.rows.filter(r => r.status === 'kosong').length : 0;
  const antreanTim = adaSaya ? s.antrean.filter(a => a.kunci !== 'tiket') : s.antrean;
  const bagianGagal = [...new Set([...gagal, ...s.gagal, ...(tim.gagal ? ['Daily Report'] : [])])];
  const muatSemua = () => { muatUlang(); s.muatUlang(); tim.muatUlang(); };
  const fmtRentang = (s: string, tahun = false) => new Date(`${s}T00:00:00`).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', ...(tahun ? { year: 'numeric' } : {}) });
  const kataPeriode = DAFTAR_PERIODE.find(p => p.kunci === periode)?.label.toLowerCase() ?? '';

  const tindak = loading || s.loading ? null : susunTindak(antreanTim, {
    terlambat: ada('terlambat') || adaSaya ? 0 : telat.total,
    jatuhTempo: kpi?.reminders.dueSoon ?? 0,
    belumLapor: adaDailyReport || adaSaya || tim.loading ? 0 : belumLapor,
  });

  const antrean = daftarAntrean(antreanTim);
  const kol = susunBaris(([
    { kunci: 'request-design', lebar: 2 }, { kunci: 'jadwal-tim', lebar: 2 }, { kunci: 'terlambat', lebar: 2 },
    { kunci: 'alur-kerja', lebar: 4 }, { kunci: 'piket', lebar: 2 },
  ] as { kunci: KunciWidget; lebar: number }[]).filter(x => ada(x.kunci)), 6);
  const adaKiri = Object.keys(kol).length > 0;

  if (!kpi && !loading) return (
    <div className="bb-beranda">
      {scope.kind === 'none' ? (
        <p className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 mb-3 text-[13px] text-slate-600">
          Ringkasan tim hanya tampil untuk akun dengan akses Analytics Dashboard. Hubungi admin bila Anda memerlukannya.
        </p>
      ) : <PesanGagal bagian={gagal.length ? gagal : ['Dashboard']} adaData={false} onMuatUlang={muatSemua} />}
      {panelSamping && <aside className="min-h-[460px] grid">{panelSamping}</aside>}
    </div>
  );

  return (
    <div className="bb-beranda">
      <PesanGagal bagian={bagianGagal} onMuatUlang={muatSemua} />
      <div className="bb-baris-judul bb-naik">
        {ada('ringkasan') ? <BarisTindak item={tindak} openMenu={openMenu} openUrl={openUrl} />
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

      {adaSaya && <RingkasanSaya user={user} kpi={kpi} tim={tim} mulai={mulai} akhir={akhir} hariIni={hariIni} kataPeriode={kataPeriode} openMenu={openMenu} openUrl={openUrl} />}

      <div className="bb-utama">
        {adaKiri && <div className="bb-kiri">
          {ada('request-design') && <KartuAngka d={0} kol={kol['request-design']} aksen="utama" judul="Request Design Project" nilai={desain.selesai} satuan={`dari ${desain.total} selesai`} kanan={desain.total ? `${fmtId(desain.persen)}%` : '—'}
            onBuka={() => openMenu('request-design-project')}>
            <IsiKartuDesain desain={desain} loading={s.loading} gagal={!s.desain} onBuka={() => openMenu('request-design-project')} openUrl={openUrl}
              banding={lalu && <BedaPeriode kini={desain.total} lalu={lalu.desain.total} satuan="request" />} />
          </KartuAngka>}

          {ada('jadwal-tim') && <KartuJadwalTim kpi={kpi} d={1} kol={kol['jadwal-tim']} onBuka={() => openMenu('reminder-schedule')} openUrl={openUrl} />}

          {ada('terlambat') && <KartuTerlambat d={2} kol={kol.terlambat} judul={adaSaya ? 'Keterlambatan tim' : 'Terlambat'} data={telat} openMenu={openMenu} openUrl={openUrl} />}

          {ada('alur-kerja') && <KartuAlurKerja d={3} kol={kol['alur-kerja']} tiket={tiket} jadwal={jadwal} lalu={lalu} kataPeriode={kataPeriode} openMenu={openMenu} />}

          {ada('piket') && <KartuPiket d={4} kol={kol.piket} piket={kpi?.piket ?? null} gagal={gagal.includes('Piket')} onBuka={() => openMenu('picket-showroom')} />}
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
          { kunci: 'tren-tiket', lebar: 5, lebarMd: 12, aksen: 'utama', ada: ada('tren-tiket'), render: () => <KartuTren d={5} kpi={kpi} /> },
          {
            kunci: 'waktu-tiket', lebar: 4, lebarMd: 6, aksen: 'hijau', ada: ada('waktu-tiket'),
            render: () => <KartuWaktuTiket d={6} waktu={waktu} lalu={lalu?.waktu ?? null} kataPeriode={kataPeriode} onBuka={() => openMenu('ticket-troubleshooting')} />,
          },
          { kunci: 'tiket-terlama', lebar: 3, lebarMd: 6, aksen: 'merah', ada: ada('tiket-terlama'), render: () => <KartuTiketTerlama d={7} kpi={kpi} openMenu={openMenu} openUrl={openUrl} /> },
        ]} />
        <Baris item={[
          { kunci: 'sumber-tiket', lebar: 8, aksen: 'ungu', ada: ada('sumber-tiket'), render: () => <KartuSumber d={7} kpi={kpi} openMenu={openMenu} /> },
          { kunci: 'unit-di-luar', lebar: 4, aksen: 'kuning', ada: !!s.unit && ada('unit-di-luar'), render: () => <KartuUnit d={8} kpi={kpi} s={s} openMenu={openMenu} /> },
        ]} />
        <Baris item={[
          { kunci: 'menunggu-keputusan', lebar: 3, aksen: 'kuning', ada: antrean.length > 0 && ada('menunggu-keputusan'), render: () => <UbinMenunggu d={9} antrean={antrean} menunggu={s.menunggu} openMenu={openMenu} openUrl={openUrl} /> },
          { kunci: 'project-progress', lebar: 3, aksen: 'hijau', ada: ada('project-progress'), render: () => <KartuProyek d={10} s={s} openMenu={openMenu} /> },
          { kunci: 'nilai-sales', lebar: 3, aksen: 'utama', ada: !!s.review && ada('nilai-sales'), render: () => <KartuNilaiSales d={11} s={s} openMenu={openMenu} /> },
          { kunci: 'pembelajaran', lebar: 3, aksen: 'hijau', ada: scope.kind === 'admin' && ada('pembelajaran'), render: () => <KartuPembelajaran d={12} kpi={kpi} s={s} openMenu={openMenu} /> },
        ]} />
      </div>
    </div>
  );
}
