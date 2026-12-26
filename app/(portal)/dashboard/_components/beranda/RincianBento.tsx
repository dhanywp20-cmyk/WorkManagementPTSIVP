'use client';

import React from 'react';
import { AKSEN_UTAMA } from '../widgets/Primitives';
import type { KPIData } from '@/lib/kpi/dasbor';
import { TrenBulanan } from '@/components/grafik/GrafikKpi';
import { PiePembelajaran } from './PieSumber';
import { Bilah, fmtId } from './Grafik';
import { Kartu, KartuAngka, Kosong, MERAH } from './Kartu';
import { KalimatSumber, PeringkatSumber } from './PeringkatSumber';
import { bukaAntrean } from './BarisTindak';
import type { BarisAntrean, BarisMenunggu, SorotanModul } from './useSorotanModul';

const BULAN = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];

type Buka = (key: string) => void;
type Sel = { d: number };

export function daftarAntrean(antrean: BarisAntrean[]): BarisAntrean[] {
  return antrean.filter(a => a.jumlah > 0).sort((a, b) => Number(!!b.mendesak) - Number(!!a.mendesak) || b.jumlah - a.jumlah);
}

type BukaUrl = (url: string, title: string) => void;

export function UbinMenunggu({ d, antrean, menunggu, openMenu, openUrl }: Sel & { antrean: BarisAntrean[]; menunggu: BarisMenunggu[]; openMenu: Buka; openUrl: BukaUrl }) {
  const total = antrean.reduce((n, a) => n + a.jumlah, 0);
  return (
    <KartuAngka d={d} judul="Menunggu keputusan" nilai={total} satuan={total ? 'hal perlu ditindak' : 'semua selesai'} warnaNilai={total ? '#b45309' : undefined}>
      {total === 0 ? <p className="bb-catatan text-emerald-700">✓ Tidak ada antrean yang tertunda.</p> : (
        <div className="flex flex-col -mb-1">
          {antrean.map(a => (
            <button key={a.kunci} type="button" onClick={() => bukaAntrean(a, openMenu, openUrl)} className="bb-antre bb-antre-rapat">
              <span className="truncate">{a.label}</span>
              <b className={a.mendesak ? 'bb-antre-ada bb-antre-merah' : 'bb-antre-ada'} title={a.detail}>{a.jumlah}</b>
            </button>
          ))}
          {menunggu.length > 0 && (
            <>
              <p className="bb-subjudul">Paling lama menunggu</p>
              {menunggu.map(m => (
                <button key={m.url} type="button" className="bb-antre bb-antre-rapat" onClick={() => openUrl(m.url, m.nama)} title={`${m.jenis} · ${m.nama}`}>
                  <span className="truncate">{m.nama}</span>
                  <b className={m.hari > 7 ? 'text-red-600' : ''}>{m.hari < 1 ? 'hari ini' : `${m.hari} hari`}</b>
                </button>
              ))}
            </>
          )}
        </div>
      )}
    </KartuAngka>
  );
}

export function KartuSumber({ d, kpi, openMenu }: Sel & { kpi: KPIData | null; openMenu: Buka }) {
  return (
    <Kartu judul="Sumber tiket" d={d} onBuka={() => openMenu('ticket-troubleshooting')} kalimat={<KalimatSumber kpi={kpi} />}>
      <PeringkatSumber kpi={kpi} />
    </Kartu>
  );
}

export function KartuUnit({ d, kpi, s, openMenu }: Sel & { kpi: KPIData | null; s: SorotanModul; openMenu: Buka }) {
  const u = s.unit;
  if (!u) return null;
  return (
    <Kartu judul="Unit pinjaman di luar" d={d} onBuka={() => openMenu('unit-movement')}
      kalimat={u.total === 0 ? <>Tidak ada pinjaman bertenggat yang masih di luar.</>
        : u.lewat > 0 ? <><span style={{ color: MERAH }}>{u.lewat} unit</span> lewat tanggal kembali.</>
          : <>{u.total} unit bertenggat, semua masih dalam batas waktu.</>}>
      {u.daftar.length > 0 ? (
        <div className="flex flex-col">
          {u.daftar.map(x => (
            <div key={x.id} className="bb-unit">
              <b title={x.barang}>{x.barang}</b>
              <small title={`${x.proyek} · ${x.pic}`}>{x.pic} · {x.hariLewat > 0 ? <em>lewat {x.hariLewat} hari</em> : `kembali ${x.kembali}`}</small>
            </div>
          ))}
        </div>
      ) : <Kosong teks="Unit yang dicatat dengan tanggal kembali akan tampil di sini." />}
      <div className="bb-statistik-mini mt-auto">
        <span><b>{kpi?.units.keluarThisMonth ?? 0}</b> keluar bulan ini</span>
        <span><b>{kpi?.units.masukThisMonth ?? 0}</b> masuk bulan ini</span>
        {u.tanpaTanggal > 0 && <span title="Unit berstatus Keluar yang tidak punya tanggal kembali, sehingga tidak dapat dinilai terlambat atau tidak"><b>{u.tanpaTanggal}</b> keluar tanpa tanggal kembali</span>}
      </div>
    </Kartu>
  );
}

export function KartuTren({ d, kpi }: Sel & { kpi: KPIData | null }) {
  const bulan = new Date().getMonth();
  const deret = kpi?.tickets.monthlyTickets ?? [];
  const ini = deret[bulan] ?? 0, lalu = bulan > 0 ? (deret[bulan - 1] ?? 0) : null;
  const beda = lalu === null ? null : ini - lalu;
  const puncak = deret.slice(0, bulan + 1).reduce((p, v, i) => (v > deret[p] ? i : p), 0);
  const totalTahun = deret.slice(0, bulan + 1).reduce((n, v) => n + v, 0);
  const rata = bulan + 1 ? totalTahun / (bulan + 1) : 0;
  return (
    <Kartu judul={`Tren tiket ${new Date().getFullYear()}`} d={d}
      kalimat={<>{BULAN[bulan]} {ini} tiket{beda !== null && beda !== 0 && <>, {beda > 0 ? 'naik' : 'turun'} {Math.abs(beda)} dari {BULAN[bulan - 1]}</>}.</>}>
      <div className="bb-statistik-mini bb-statistik-atas">
        <span><b>{totalTahun}</b> tiket tahun ini</span>
        <span><b>{fmtId(rata)}</b> rata-rata / bulan</span>
        <span>Tersibuk <b>{BULAN[puncak]}</b> ({deret[puncak] ?? 0})</span>
      </div>
      <div className="mt-auto"><TrenBulanan data={deret.length ? deret : Array(12).fill(0)} viewH={150} warna={AKSEN_UTAMA} /></div>
    </Kartu>
  );
}

export function KartuTiketTerlama({ d, kpi, openMenu, openUrl }: Sel & { kpi: KPIData | null; openMenu: Buka; openUrl: BukaUrl }) {
  const tua = kpi?.tiketTua ?? [];
  return (
    <Kartu judul="Tiket terbuka terlama" d={d} onBuka={() => openMenu('ticket-troubleshooting')}
      kalimat={tua.length ? <>Tiket tertua sudah terbuka <span style={{ color: tua[0].hari > 7 ? MERAH : undefined }}>{tua[0].hari} hari</span>.</> : <span className="text-emerald-700">✓ Tidak ada tiket terbuka.</span>}>
      <div className="flex flex-col">
        {tua.map(t => (
          <button key={t.id} type="button" className="bb-antre bb-antre-dua" onClick={() => openUrl(`/ticketing?open=${t.id}`, t.proyek)}>
            <span className="min-w-0 flex-1 text-left">
              <span className="block truncate font-semibold text-slate-800">{t.proyek}</span>
              <small className="block truncate text-[12px] text-slate-500">{t.handler} · {t.status}</small>
            </span>
            <b className={t.hari > 7 ? 'text-red-600' : ''}>{t.hari} hari</b>
          </button>
        ))}
      </div>
    </Kartu>
  );
}

export function KartuProyek({ d, s, openMenu }: Sel & { s: SorotanModul; openMenu: Buka }) {
  const proyek = s.proyek ?? [];
  return (
    <Kartu judul="Project Progress" d={d} onBuka={() => openMenu('project-progress')}
      sisi={<span className="text-[12px] font-semibold text-slate-500">Target terdekat</span>}
      kalimat={s.loading || proyek.length === 0 ? undefined : (() => {
        const kendala = proyek.reduce((n, p) => n + p.kendala, 0);
        const rata = proyek.reduce((n, p) => n + p.persen, 0) / proyek.length;
        return <>{proyek.length} proyek terdekat, rata-rata {fmtId(rata, 0)}% selesai{kendala > 0 ? <> · <span style={{ color: MERAH }}>{kendala} kendala</span></> : ' · tanpa kendala'}.</>;
      })()}>
      <div className="flex flex-col">
        {s.loading ? <span className="bb-kerangka w-full h-12" aria-hidden="true" />
          : proyek.length === 0 ? <Kosong teks={s.proyek ? 'Belum ada proyek berjalan.' : 'Data proyek belum dapat dimuat.'} />
            : proyek.map(p => (
              <button key={p.id} type="button" className="bb-proyek" onClick={() => openMenu('project-progress')}>
                <span className="bb-proyek-nama" title={p.nama}>{p.nama}</span>
                <span className="bb-proyek-angka">{p.persen}%</span>
                <span className="bb-proyek-bilah"><Bilah persen={p.persen} warna={AKSEN_UTAMA} label={p.nama} /></span>
                <span className="bb-proyek-info">{p.lewat ? <em>Target {p.target} terlewati</em> : <>Target {p.target}</>}{p.kendala > 0 && <em> · {p.kendala} kendala</em>}</span>
              </button>
            ))}
      </div>
    </Kartu>
  );
}

export function KartuNilaiSales({ d, s, openMenu }: Sel & { s: SorotanModul; openMenu: Buka }) {
  const r = s.review;
  if (!r) return null;
  return (
    <Kartu judul="Nilai dari Sales" d={d} onBuka={() => openMenu('form-bast')}
      kalimat={r.jumlah === 0 ? undefined : <>Rata-rata {fmtId(r.rata)} dari 5 - {r.rata >= 4.5 ? 'sangat memuaskan' : r.rata >= 4 ? 'memuaskan' : r.rata >= 3 ? 'cukup, perlu dijaga' : 'perlu perbaikan'}.</>}>
      {r.jumlah === 0 ? <Kosong teks="Belum ada review." /> : (
        <>
          <div className="flex items-baseline gap-1.5 mb-2.5">
            <span className="bb-angka-besar">{fmtId(r.rata)}</span>
            <span className="text-[12.5px] font-semibold text-slate-500">dari 5 · rata-rata</span>
          </div>
          <div className="flex flex-col gap-2">
            {r.rincian.map(n => (
              <div key={n.label} title={`${n.jumlah} penilaian`}>
                <p className="flex justify-between gap-2 text-[12.5px] font-semibold text-slate-600 mb-1"><span className="truncate">{n.label}</span><b className="text-slate-900 tabular-nums">{fmtId(n.rata)}</b></p>
                <Bilah persen={(n.rata / 5) * 100} warna={AKSEN_UTAMA} label={n.label} />
              </div>
            ))}
          </div>
          <div className="bb-statistik-mini mt-auto pt-3">
            <span><b>{r.jumlah}</b> review Demo & BAST terbaru</span>
            <span title={r.terendahNama} className="truncate">Terendah <b>{fmtId(r.terendahNilai)}</b> · {r.terendahNama}</span>
          </div>
        </>
      )}
    </Kartu>
  );
}

export function KartuPembelajaran({ d, kpi, s, openMenu }: Sel & { kpi: KPIData | null; s: SorotanModul; openMenu: Buka }) {
  const lc = kpi?.learning;
  const persenLulus = lc?.totalSessions ? (lc.completedSessions / lc.totalSessions) * 100 : 0;
  return (
    <Kartu judul="Pembelajaran tim" d={d} onBuka={() => openMenu('learning-center')}
      kalimat={<>{fmtId(persenLulus, 0)}% lulus quiz · {lc?.totalParticipants ?? 0} peserta · skor rata-rata {lc?.avgScore ?? 0}</>}>
      <PiePembelajaran kpi={kpi} techNote={s.techNote} />
    </Kartu>
  );
}
