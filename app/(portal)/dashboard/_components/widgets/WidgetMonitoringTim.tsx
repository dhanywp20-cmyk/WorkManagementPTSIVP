'use client';

import React, { useMemo } from 'react';
import { hitungKinerja, laporPerHari, seringKosong, type LaporHarian } from '@/lib/kpi/kinerja-tim';
import { type WidgetProps, WidgetCard, EmptyState, Loading } from './Primitives';
import { useDaftarTim, type Anggota, type DaftarTim } from './daftar-tim';
import { useMingguTim } from './minggu-tim';
import { IkonTeks } from '@/components/ui/Ikon';
import { CincinProgres } from './BagianWidget';
import { LaporMingguan } from './LaporMingguan';
import { WARNA_STATUS } from './RingkasanTim';

const BANYAK_SERING_KOSONG = 6;

interface LaporPekan { hari: LaporHarian[]; kosong: ReturnType<typeof seringKosong> }

function useLaporMinggu(rows: Anggota[], tanggal: string): LaporPekan | null {
  const minggu = useMingguTim(0);
  return useMemo(() => {
    if (minggu.loading || minggu.gagal || !rows.length) return null;
    const { baris } = hitungKinerja({ anggota: rows, minggu, mingguIni: true, deret: undefined, mulai: minggu.mulai, akhir: minggu.akhir, hariIni: tanggal });
    return { hari: laporPerHari(baris, minggu, tanggal), kosong: seringKosong(baris, BANYAK_SERING_KOSONG) };
  }, [rows, tanggal, minggu]);
}

function jumlahStatus({ rows, hariKerja }: DaftarTim, minggu: LaporHarian[] | undefined) {
  if (hariKerja || !minggu) {
    const hitung = (s: Anggota['status']) => rows.filter(r => r.status === s).length;
    return { manual: hitung('manual'), otomatis: hitung('otomatis'), kosong: hitung('kosong') };
  }
  const jumlah = (k: 'manual' | 'otomatis' | 'kosong') => minggu.reduce((n, h) => n + h[k], 0);
  return { manual: jumlah('manual'), otomatis: jumlah('otomatis'), kosong: jumlah('kosong') };
}

function BelumLapor({ anggota, onBuka }: { anggota: Anggota[]; onBuka: () => void }) {
  if (!anggota.length) return <p className="text-xs font-semibold text-green-700 flex items-center"><IkonTeks nama="🎉" />Semua tim punya Daily Report atau aktivitas hari ini.</p>;
  return (
    <>
      <p className="text-[11px] font-bold uppercase tracking-wide mb-1" style={{ color: WARNA_STATUS.kosong }}>Belum isi & tanpa aktivitas ({anggota.length})</p>
      <div className="grid bb-lapor-daftar">
        {anggota.map(m => (
          <button key={m.id} type="button" onClick={onBuka}
            className="flex items-center gap-1.5 min-w-0 py-1 px-1.5 -mx-1.5 hover:bg-slate-50 rounded-md transition-colors text-left">
            <span className="w-1.5 h-1.5 rounded-full shrink-0" style={{ background: WARNA_STATUS.kosong }} />
            <span className="text-[13px] font-semibold text-slate-700 leading-snug truncate">{m.name}</span>
          </button>
        ))}
      </div>
    </>
  );
}

function SeringKosong({ anggota }: { anggota: LaporPekan['kosong'] }) {
  return (
    <div className="mt-3 pt-3 border-t border-slate-100">
      <p className="text-[11px] font-bold uppercase tracking-wide mb-1 text-slate-500">Paling sering kosong minggu ini</p>
      <ul className="grid gap-0.5">
        {anggota.map(a => (
          <li key={a.id} className="flex items-center justify-between gap-2 py-0.5 text-[12.5px]">
            <span className="min-w-0 truncate font-medium text-slate-700">{a.nama}</span>
            <span className="shrink-0 font-bold tabular-nums text-slate-900">{a.hari} hari</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export const TeamMonitoringWidget: React.FC<WidgetProps> = ({ openMenu }) => {
  const tim = useDaftarTim();
  const { loading, gagal, rows, tanggal, hariKerja } = tim;
  const minggu = useLaporMinggu(rows, tanggal);
  const pekan = !hariKerja && !!minggu;
  const judul = `Daily Report Tim · ${pekan ? 'minggu ini' : new Date(`${tanggal}T00:00:00`).toLocaleDateString('id-ID', { weekday: 'short', day: 'numeric', month: 'short' })}`;

  if (loading) return <WidgetCard title={judul} icon="🧭" accent="#0891b2"><Loading /></WidgetCard>;

  const { manual, otomatis, kosong } = jumlahStatus(tim, minggu?.hari);
  const sudah = manual + otomatis, total = sudah + kosong;
  const pct = total > 0 ? Math.round((sudah / total) * 100) : 0;
  const belum = rows.filter(r => r.status === 'kosong').sort((a, b) => a.name.localeCompare(b.name, 'id'));
  const legenda = [
    { label: 'Isi manual', nilai: manual, warna: WARNA_STATUS.manual },
    { label: 'Otomatis', nilai: otomatis, warna: WARNA_STATUS.otomatis },
    { label: 'Kosong', nilai: kosong, warna: WARNA_STATUS.kosong },
  ];

  return (
    <WidgetCard title={judul} icon="🧭" accent="#0891b2" onSeeAll={() => openMenu('daily-report')} seeAllLabel="Buka">
      {rows.length === 0 ? (
        <EmptyState text={gagal ? 'Data Daily Report belum dapat dimuat.' : 'Belum ada anggota Team PTS terdaftar.'} />
      ) : (
        <div className="flex flex-col h-full">
          <div className="flex items-center gap-3">
            <CincinProgres pct={pct} sudah={sudah} total={total} />
            <dl className="grid gap-1.5 text-[12px] flex-1 min-w-0">
              {legenda.map(l => (
                <div key={l.label} className="flex items-center justify-between gap-2">
                  <dt className="flex items-center gap-1.5 text-slate-600"><span className="w-2 h-2 rounded-full" style={{ background: l.warna }} />{l.label}</dt>
                  <dd className="font-bold text-slate-900 tabular-nums">{l.nilai}</dd>
                </div>
              ))}
              <div className="flex items-center justify-between gap-2 pt-1.5 border-t border-slate-100"><dt className="text-slate-600">Total tim</dt><dd className="font-bold text-slate-900 tabular-nums">{rows.length}</dd></div>
            </dl>
          </div>
          {minggu && <LaporMingguan hari={minggu.hari} />}
          <div className="mt-3 pt-3 border-t border-slate-100">
            {hariKerja ? <BelumLapor anggota={belum} onBuka={() => openMenu('daily-report')} />
              : <p className="text-xs font-semibold text-slate-500">Hari ini bukan hari kerja. Daily Report tidak wajib diisi.</p>}
          </div>
          {!!minggu?.kosong.length && <SeringKosong anggota={minggu.kosong} />}
        </div>
      )}
    </WidgetCard>
  );
};
