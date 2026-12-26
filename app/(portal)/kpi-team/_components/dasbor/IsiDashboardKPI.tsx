'use client';

import { PitaRingkas } from './PitaRingkas';
import { RelSeksi } from './UbinDasbor';
import { BarisTicketKPI } from './BarisTicketKPI';
import { BarisRingkasanKPI } from './BarisRingkasanKPI';
import { BarisTrenKPI } from './BarisTrenKPI';
import type { KPIData, Scope } from './TipeDasbor';

export interface IsiDashboardKPIProps {
  kpi: KPIData | null;
  loading: boolean;
  scope: Scope;
}

export function IsiDashboardKPI({ kpi, loading, scope }: IsiDashboardKPIProps) {
  return (
    <>
      <div className="p-4 grid grid-cols-1 lg:grid-cols-12 gap-3 md:gap-4 items-start">

          <div className="grid grid-cols-1 gap-3 lg:contents">

            <PitaRingkas kpi={kpi} loading={loading}
              catatan={scope.kind==='pts_sup' ? (scope.ptsTeamType ?? 'Tim') : scope.kind==='admin' ? 'Semua Tim' : 'Tim Saya'}/>

            <RelSeksi judul="Operasional"/>

            <BarisTicketKPI
              kpi={kpi} loading={loading} scope={scope}
            />

            <RelSeksi judul="Distribusi Tiket"/>

            <BarisRingkasanKPI
              kpi={kpi} loading={loading}
            />

            <RelSeksi judul="Tim & Pembelajaran"/>

            <BarisTrenKPI
              kpi={kpi} loading={loading} scope={scope}
            />

          </div>
      </div>
    </>
  );
}
