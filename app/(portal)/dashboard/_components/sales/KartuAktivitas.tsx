'use client';

import React, { useMemo } from 'react';
import { hariIni } from '@/lib/checklist/inti';
import { teksDurasi } from '@/lib/kpi/waktu-tiket';
import { aktivitasBulanan, type BulanSales } from '@/lib/sales/ringkasan';
import { hasMenu } from '../widgets/permissions';
import { Loading, WidgetCard, type WidgetProps } from '../widgets/Primitives';
import { useDataSales } from './useDataSales';

const SERI = [
  { kunci: 'jadwal', nama: 'Jadwal', menu: 'reminder-schedule' },
  { kunci: 'desain', nama: 'Design', menu: 'request-design-project' },
  { kunci: 'tiket', nama: 'Tiket', menu: 'ticket-troubleshooting' },
] as const;

function Kolom({ b, puncak, seri }: { b: BulanSales; puncak: number; seri: typeof SERI[number][] }) {
  const rincian = seri.map(s => `${s.nama} ${b[s.kunci]}`).join(' · ');
  return (
    <div className="bb-akt-kolom" title={`${b.label}: ${rincian}`}>
      <b>{b.total || ''}</b>
      <span style={{ height: `${(b.total / puncak) * 100}%` }}>
        {seri.map(s => b[s.kunci] > 0 && <i key={s.kunci} data-jenis={s.kunci} style={{ flexGrow: b[s.kunci] }} />)}
      </span>
      <small>{b.label}</small>
    </div>
  );
}

export const KartuAktivitas: React.FC<WidgetProps> = ({ user }) => {
  const { data } = useDataSales(user);
  const a = useMemo(() => (data ? aktivitasBulanan(data, hariIni()) : null), [data]);
  const seri = SERI.filter(s => hasMenu(user, s.menu));
  if (a?.total === 0) return null;
  const puncak = Math.max(1, ...(a?.bulan.map(b => b.total) ?? []));

  return (
    <WidgetCard title="Permintaan 6 bulan" icon="📊" accent="#0e7490">
      {!data || !a ? <Loading /> : (
        <div className="flex flex-col h-full gap-3">
          <div className="bb-akt-legenda">
            {seri.map(s => <span key={s.kunci}><i data-jenis={s.kunci} aria-hidden="true" />{s.nama} <b>{a.bulan.reduce((n, b) => n + b[s.kunci], 0)}</b></span>)}
          </div>
          <div className="bb-akt" role="img" aria-label={`Permintaan per bulan: ${a.bulan.map(b => `${b.label} ${b.total}`).join(', ')}`}>
            {a.bulan.map(b => <Kolom key={b.kunci} b={b} puncak={puncak} seri={seri} />)}
          </div>
          {a.medianTiketJam !== null && (
            <p className="text-[12px] text-slate-500">Tiket Anda selesai dalam <b className="font-bold text-slate-800">{teksDurasi(a.medianTiketJam)}</b> (nilai tengah {a.tiketSelesai} tiket)</p>
          )}
        </div>
      )}
    </WidgetCard>
  );
};
