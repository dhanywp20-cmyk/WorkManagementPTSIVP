'use client';

import React, { useCallback } from 'react';
import { getMonday, monthStart, todayStr } from '../dasbor/BantuDasbor';
import { susunKpi } from '../dasbor/susun-kpi';
import { lingkupSaya, namaKelompokPTS } from '@/lib/kelompok/inti';
import { supabase } from '@/lib/supabase/klien';
import type { PenggunaPortal as User } from '@/lib/pengguna/tipe';
import { KPIData, Scope } from '../dasbor/TipeDasbor';

export interface MuatKPIKonteks {
  currentUser: User;
  scope: Scope;
  scopeReady: boolean;
  setKpi: React.Dispatch<React.SetStateAction<KPIData | null>>;
  setLoading: React.Dispatch<React.SetStateAction<boolean>>;
}

export function useMuatKPI({ currentUser, scope, scopeReady, setKpi, setLoading }: MuatKPIKonteks) {
  const fetchKPI = useCallback(async () => {
    if (!scopeReady || scope.kind === 'none') { setLoading(false); return; }
    setLoading(true);
    try {
      const today     = todayStr();

      let namaDikecualikan: string[] = [];
      if (scope.kind === 'admin') {
        const kelompokDikecualikan = namaKelompokPTS().filter(t => !lingkupSaya(currentUser?.id).includes(t));
        if (kelompokDikecualikan.length > 0) {
          const { data: anggotaDikecualikan } = await supabase.from('users')
            .select('full_name').in('team_type', kelompokDikecualikan);
          namaDikecualikan = (anggotaDikecualikan ?? []).map((u) => u.full_name as string).filter(Boolean);
        }
      }

      type Penyaring = { in(c: 'assign_name', v: string[]): unknown; not(c: 'assign_name', op: 'in', v: string): unknown };
      const scopeNama = <Q extends Penyaring>(q: Q): Q => {
        if (scope.kind === 'pts_sup' && scope.ptsMemberNames?.length) {
          return q.in('assign_name', scope.ptsMemberNames) as Q;
        }
        if (namaDikecualikan.length > 0) return q.not('assign_name', 'in', `(${namaDikecualikan.map(n => `"${n}"`).join(',')})`) as Q;
        return q;
      };

      const [ticketsRes, actLogsRes, remindersRes, piketHolidaysRes, piketWeekRes, kegiatanRes, movRes, usersRes, lcSessionsRes] =
        await Promise.all([
          scopeNama(supabase.from('tickets').select('id,project_name,status,assign_name,sales_division,date,created_at,product')),
          supabase.from('activity_logs').select('id,ticket_id,new_status,created_at,handler_name').order('created_at',{ascending:false}).limit(500),
          scopeNama(supabase.from('reminders').select('id,project_name,assign_name,assigned_to,status,category,due_date,due_time,product,batch_id')),
          supabase.from('picket_holidays').select('date'),
          supabase.from('piket_schedules').select('id,day_date,pic_ivp_name,pic_ump_name,pic_mvi_name').gte('day_date', getMonday()).lte('day_date', todayStr()).order('day_date'),
          supabase.from('piket_tamu_detail').select('id,created_at').gte('created_at', today),
          supabase.from('movement_logs').select('id,status_barang,tanggal,nama_pts').gte('tanggal', monthStart()),
          scope.kind === 'admin'
            ? supabase.from('users').select('id,role,team_type')
            : Promise.resolve({ data: [] }),
          scope.kind === 'admin'
            ? supabase.from('lc_quiz_attempts').select('id,user_id,score,passed,is_submitted,grading_status').eq('is_submitted', true).neq('grading_status', 'pending_review')
            : Promise.resolve({ data: [] }),
        ]);

      setKpi(susunKpi({
        scope,
        tiket: ticketsRes.data ?? [], log: actLogsRes.data ?? [], jadwal: remindersRes.data ?? [], libur: piketHolidaysRes.data ?? [],
        piketMinggu: piketWeekRes.data ?? [], tamu: kegiatanRes.data ?? [], unit: movRes.data ?? [], pengguna: usersRes.data ?? [], quiz: lcSessionsRes.data ?? [],
      }));
    } catch(e){ console.error('KPI fetch error:',e); }
    finally { setLoading(false); }
  }, [scope, scopeReady, currentUser]);
  return { fetchKPI };
}
