'use client';

import { useState, useCallback, useEffect } from 'react';
import { supabase } from '@/lib/supabase/klien';
import { lingkupSaya } from '@/lib/kelompok/inti';
import type { SumberKPI } from '@/lib/kpi/sumber';
import { KPIMember, KPIUser, type Scope } from '../shared';

export interface AnggotaKpiParams {
  scopeReady: boolean;
  scope: Scope;
  kpiPeriodLen: '6m' | '1y';
  kpiStartMonth: number;
  kpiYear: number;
  currentUser: KPIUser | null;
  buildMembers: (membersData: any[], start: string, end: string, sumberGabung?: SumberKPI) => Promise<KPIMember[]>;
}

export function useAnggotaKpi({ scopeReady, scope, kpiPeriodLen, kpiStartMonth, kpiYear, currentUser, buildMembers }: AnggotaKpiParams) {
  const [kpiMembers, setKpiMembers] = useState<KPIMember[]>([]);
  const [kpiLoading, setKpiLoading] = useState(false);

  const fetchKPIMembers = useCallback(async () => {
    if (!scopeReady || scope.kind === 'none') return;
    setKpiLoading(true);
    try {
      const pad = (n: number) => String(n).padStart(2, '0');
      const monthCount = kpiPeriodLen === '6m' ? 6 : 12;
      const endMonth   = Math.min(kpiStartMonth + monthCount - 1, 12);
      const endDay     = new Date(kpiYear, endMonth, 0).getDate();
      const kpiStart   = `${kpiYear}-${pad(kpiStartMonth)}-01`;
      const kpiEnd     = `${kpiYear}-${pad(endMonth)}-${endDay}`;

      let mQ = supabase.from('users').select('id,full_name,jabatan,team_type,role,kpi_enabled');
      if (scope.kind === 'team') {
        mQ = mQ.eq('id', currentUser!.id);
      } else {
        mQ = mQ.eq('kpi_enabled', true);
        if (scope.kind === 'pts_sup') {
          mQ = mQ.eq('role', 'team').eq('team_type', scope.ptsTeamType ?? '');
        } else {
          mQ = mQ.in('team_type', lingkupSaya(currentUser?.id)).eq('role', 'team');
        }
      }
      const { data: mData } = await mQ;
      if (!mData?.length) { setKpiMembers([]); setKpiLoading(false); return; }

      const built = await buildMembers(mData, kpiStart, kpiEnd);
      setKpiMembers(built);
    } catch {  }
    finally { setKpiLoading(false); }
  }, [scopeReady, scope, kpiYear, kpiPeriodLen, kpiStartMonth, buildMembers, currentUser]);

  useEffect(() => { fetchKPIMembers(); }, [fetchKPIMembers]);

  return { kpiMembers, kpiLoading, fetchKPIMembers };
}
