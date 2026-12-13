'use client';

import React from 'react';
import { type WidgetProps, WidgetCard, EmptyState, Loading } from './primitives';
import { useDaftarTim } from './daftar-tim';
import { IkonTeks } from '@/components/shared/Ikon';
import { CincinProgres } from './bagian-widget';
import { WARNA_STATUS } from './ringkasan-tim';

export const TeamMonitoringWidget: React.FC<WidgetProps> = ({ openMenu }) => {
  const { loading, rows, tanggal } = useDaftarTim();
  const judul = `Daily Report Tim · ${new Date(`${tanggal}T00:00:00`).toLocaleDateString('id-ID', { weekday: 'short', day: 'numeric', month: 'short' })}`;

  if (loading) return <WidgetCard title={judul} icon="🧭" accent="#0891b2"><Loading /></WidgetCard>;

  const total = rows.length;
  const manual = rows.filter(r => r.status === 'manual').length;
  const otomatis = rows.filter(r => r.status === 'otomatis').length;
  const belum = rows.filter(r => r.status === 'kosong').sort((a, b) => a.name.localeCompare(b.name, 'id'));
  const sudah = manual + otomatis;
  const pct = total > 0 ? Math.round((sudah / total) * 100) : 0;
  const legenda = [
    { label: 'Isi manual', nilai: manual, warna: WARNA_STATUS.manual },
    { label: 'Otomatis', nilai: otomatis, warna: WARNA_STATUS.otomatis },
    { label: 'Kosong', nilai: belum.length, warna: WARNA_STATUS.kosong },
  ];

  return (
    <WidgetCard title={judul} icon="🧭" accent="#0891b2" onSeeAll={() => openMenu('daily-report')} seeAllLabel="Buka">
      {total === 0 ? (
        <EmptyState text="Belum ada anggota Team PTS terdaftar." />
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
              <div className="flex items-center justify-between gap-2 pt-1.5 border-t border-slate-100"><dt className="text-slate-600">Total tim</dt><dd className="font-bold text-slate-900 tabular-nums">{total}</dd></div>
            </dl>
          </div>
          <div className="mt-4 pt-3 border-t border-slate-100">
            {belum.length === 0 ? (
              <p className="text-xs font-semibold text-green-700 flex items-center"><IkonTeks nama="🎉" />Semua tim punya Daily Report atau aktivitas hari ini!</p>
            ) : (
              <>
                <p className="text-[11px] font-bold uppercase tracking-wide mb-1" style={{ color: WARNA_STATUS.kosong }}>Belum isi & tanpa aktivitas ({belum.length})</p>
                <div className="grid bb-lapor-daftar">
                  {belum.map(m => (
                    <button key={m.id} type="button" onClick={() => openMenu('daily-report')}
                      className="flex items-center gap-1.5 min-w-0 py-1 px-1.5 -mx-1.5 hover:bg-slate-50 rounded-md transition-colors text-left">
                      <span className="w-1.5 h-1.5 rounded-full shrink-0" style={{ background: WARNA_STATUS.kosong }} />
                      <span className="text-[13px] font-semibold text-slate-700 leading-snug truncate">{m.name}</span>
                    </button>
                  ))}
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </WidgetCard>
  );
};
