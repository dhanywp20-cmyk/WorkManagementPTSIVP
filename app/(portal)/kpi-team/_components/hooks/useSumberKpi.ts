'use client';

import { useState } from 'react';
import { useEffect, useCallback } from 'react';
import { supabase } from '@/lib/supabase/klien';
import { pesanGalat } from '@/lib/galat/pesan';
import { notifyKPIAlert } from '@/lib/notifikasi/dalam-aplikasi';
import { lingkupSaya } from '@/lib/kelompok/inti';
import { KPIUser, KPIMember, KPISettings, Scope, PeriodKey, getPeriodRange, pesanBobotKpi } from '../shared';
import { bacaPicPiket } from '@/lib/piket/inti';
import { ambilRekapLCTahunan, REKAP_LC_KOSONG } from '@/lib/kuis/kpi-lc-tahunan';
import { ingat } from '@/lib/umum/cache-singkat';
import { saringSumberKPI, type SumberKPI } from '@/lib/kpi/sumber';
import { ambilLCPeriode, LC_PERIODE_KOSONG } from '@/lib/kuis/kpi-lc-periode';
import { satuPerJadwal } from '@/lib/jadwal/sebatch';
import { hitungTelatKPI, msStempel } from '@/lib/tiket/tenggat';

export interface SumberKpiKonteks {
  currentUser: KPIUser | null;
}

export function pesanGagalKpi(e: { code?: string; message: string }): string {
  return e.code === '42501' || /row-level security/i.test(e.message)
    ? 'Akun ini tidak diizinkan menyimpan perubahan ini. Pengaturan bobot KPI: hanya Admin / Full Access. Riwayat KPI: Admin / Full Access, atau Supervisor PTS untuk timnya sendiri.'
    : e.message;
}

export async function simpanPengaturanKpi(s: KPISettings): Promise<string | null> {
  const galatBobot = pesanBobotKpi(s);
  if (galatBobot) return galatBobot;
  try {
    const { error } = await supabase.from('kpi_global_settings').upsert({ id: 1, settings: s, updated_at: new Date().toISOString() });
    if (error) return 'Pengaturan KPI gagal disimpan: ' + pesanGagalKpi(error);
  } catch (e) {
    return 'Pengaturan KPI gagal disimpan: ' + pesanGalat(e);
  }
  try { localStorage.setItem('kpi_global_settings', JSON.stringify(s)); } catch {  }
  return null;
}

export function useSumberKpi({ currentUser }: SumberKpiKonteks) {
  const [scope,      setScope]      = useState<Scope>({ kind: 'none' });
  const [scopeReady, setScopeReady] = useState(false);
  const [period,  setPeriod]  = useState<PeriodKey>('Bulan Ini');
  const [members, setMembers] = useState<KPIMember[]>([]);
  const [prevMembers, setPrevMembers] = useState<KPIMember[]>([]);
  const [loading, setLoading] = useState(false);

  const saveKpiSettings = useCallback((s: KPISettings) => simpanPengaturanKpi(s), []);

  const ambilSumber = useCallback(async (membersData: any[], start: string, end: string): Promise<SumberKPI> => {
    const endFull   = end + 'T23:59:59';
    const mNames    = membersData.map((m) => m.full_name as string);
    const mIds      = membersData.map((m) => m.id as string);
    const [ticketsR, actR, remR, piketR, formRevR, techNotesR] = await Promise.all([
      supabase.from('tickets').select('id,assign_name,status,date,created_at,activity_logs(new_status,created_at),overdue_settings(ticket_id,due_date,due_hours,created_at)')
        .eq('activity_logs.new_status', 'Solved')
        .in('assign_name', mNames).gte('created_at', start).lte('created_at', endFull),
      supabase.from('activity_logs').select('id,ticket_id,handler_name,created_at')
        .in('handler_name', mNames).gte('created_at', start).lte('created_at', endFull)
        .order('created_at', { ascending: true }),
      supabase.from('reminders').select('id,assign_name,status,due_date,created_at,batch_id')
        .in('assign_name', mNames).gte('created_at', start).lte('created_at', endFull),
      supabase.from('piket_schedules').select('pic,pic_ivp_name,pic_ump_name,pic_mvi_name,pic_ivp_id,pic_ump_id,pic_mvi_id,day_date')
        .gte('day_date', start).lte('day_date', end),
      supabase.from('form_reviews')
        .select('id,assign_name,grade_product_knowledge,grade_training_customer,grade_product_knowledge_bast,created_at')
        .in('assign_name', mNames).gte('created_at', start).lte('created_at', endFull)
        .or('grade_product_knowledge.not.is.null,grade_product_knowledge_bast.not.is.null'),
      supabase.from('tech_notes').select('id,author_id,status,reviewed_at')
        .in('author_id', mIds).eq('status', 'approved')
        .gte('reviewed_at', start).lte('reviewed_at', endFull),
    ]);
    return {
      tickets: (ticketsR.data ?? []),
      actLogs: (actR.data ?? []),
      reminders: (remR.data ?? []),
      piketRows: (piketR.data ?? []),
      formReviews: (formRevR.data ?? []),
      techNotes: (techNotesR.data ?? []),
    };
  }, []);

  const buildMembers = useCallback(async (membersData: any[], start: string, end: string, sumberGabung?: SumberKPI): Promise<KPIMember[]> => {
    const mIds      = membersData.map((m) => m.id as string);
    const tahun     = new Date(end).getFullYear();

    const [sumber, rekapLC, lcPeriode] = await Promise.all([
      sumberGabung ? saringSumberKPI(sumberGabung, start, end) : ambilSumber(membersData, start, end),
      ingat(`rekap-lc:${tahun}:${[...mIds].sort().join(',')}`, () => ambilRekapLCTahunan(mIds, tahun), 60_000),
      ambilLCPeriode(mIds, start, end),
    ]);
    const { tickets, actLogs, reminders, piketRows, formReviews, techNotes } = sumber;

    return membersData.map((m: any): KPIMember => {
      const name = m.full_name as string;
      const uid  = m.id as string;

      const myT   = tickets.filter((t) => t.assign_name === name);
      const tSol  = myT.filter((t) => t.status === 'Solved');
      const telat = hitungTelatKPI(myT, myT.flatMap((t) => t.overdue_settings ?? []));
      const tDays = tSol.reduce((acc: number, t) => {
        const d = (new Date(t.date ?? '').getTime() - new Date(t.created_at ?? '').getTime()) / 86400000;
        return acc + Math.max(0, d);
      }, 0);

      const myRem  = satuPerJadwal(reminders.filter((r) => r.assign_name === name));
      const remDone = myRem.filter((r) => r.status === 'done').length;

      const myLC     = lcPeriode[uid] ?? LC_PERIODE_KOSONG;
      const lcScores = myLC.nilai;
      const lcAvg    = myLC.rataRata;

      const myReviews = formReviews.filter((r) => r.assign_name === name);
      const formReviewTotal = myReviews.length;
      const formReviewLowRating = myReviews.filter((r) => {
        const g1 = r.grade_product_knowledge ?? 5;
        const g2 = r.grade_training_customer ?? 5;
        const g3 = r.grade_product_knowledge_bast ?? 5;
        return g1 < 3 || g2 < 3 || g3 < 3;
      }).length;

      const techNotesApproved = techNotes.filter((tn) => tn.author_id === uid).length;

      const piketFilled = piketRows.filter((p) => bacaPicPiket(p as unknown as Parameters<typeof bacaPicPiket>[0])?.name === name).length;

      const myTIds = new Set(myT.map((t) => t.id as string));
      const firstAct: Record<string, string> = {};
      actLogs.filter((a) => myTIds.has(a.ticket_id ?? '') && a.handler_name === name)
        .forEach((a) => { if (a.ticket_id && a.created_at && !firstAct[a.ticket_id]) firstAct[a.ticket_id] = a.created_at; });
      const resTimes = myT.filter((t) => firstAct[t.id])
        .map((t) => Math.max(0, (msStempel(firstAct[t.id]) - msStempel(t.created_at ?? '')) / 3600000));
      const avgRT = resTimes.length ? Math.round(resTimes.reduce((a: number, b: number) => a + b, 0) / resTimes.length) : 0;

      const monthlyTickets = Array.from({ length: 12 }, (_, mi) =>
        myT.filter((t) => new Date(t.created_at ?? '').getMonth() === mi).length
      );

      return {
        id: uid, name, team_type: m.team_type ?? '', jabatan: m.jabatan ?? '',
        ticketsHandled: myT.length, ticketsSolved: tSol.length,
        ticketsOverdue: telat.total, ticketsSolvedLate: telat.selesaiTelat,
        avgResolutionDays: tSol.length ? Math.round(tDays / tSol.length) : 0,
        remindersAssigned: myRem.length, remindersDone: remDone,
        lcAttempts: myLC.attempts, lcAvgScore: lcAvg,
        lcPassed: myLC.lulus,
        lcScores,
        piketFilled, ticketAvgResponseHours: avgRT,
        formReviewTotal, formReviewLowRating,
        techNotesApproved,
        monthlyTickets,
        lcTahunan: rekapLC[uid] ?? REKAP_LC_KOSONG,
      };
    });
  }, [ambilSumber]);

  const fetchAllData = useCallback(async () => {
    if (!scopeReady || scope.kind === 'none') return;
    setLoading(true);
    try {
      let mQ = supabase.from('users').select('id,full_name,jabatan,team_type,role');
      if (scope.kind === 'team') {
        mQ = mQ.eq('id', currentUser!.id);
      } else if (scope.kind === 'pts_sup') {
        mQ = mQ.eq('role', 'team').eq('team_type', scope.ptsTeamType ?? '');
      } else {
        mQ = mQ.in('team_type', lingkupSaya(currentUser?.id)).eq('role', 'team');
      }
      const { data: mData } = await mQ;
      if (!mData?.length) { setLoading(false); return; }

      const { start, end, prevStart, prevEnd } = getPeriodRange(period);
      const sumberGabung = await ambilSumber(mData, prevStart, end);
      const [cur, prev] = await Promise.all([
        buildMembers(mData, start, end, sumberGabung),
        buildMembers(mData, prevStart, prevEnd, sumberGabung),
      ]);
      setMembers(cur);
      setPrevMembers(prev);
      cur.forEach(m => {
        if (m.ticketsHandled >= 5 && m.id) {
          const solveRate = (m.ticketsSolved / m.ticketsHandled) * 100;
          if (solveRate < 50) void notifyKPIAlert(m.id, m.name, solveRate);
        }
      });
    } catch {  }
    finally { setLoading(false); }
  }, [scopeReady, scope, period, buildMembers, ambilSumber, currentUser]);

  useEffect(() => { fetchAllData(); }, [fetchAllData]);
  return {
    buildMembers, fetchAllData, saveKpiSettings, scope, setScope, scopeReady, setScopeReady, period, setPeriod,
    members, prevMembers, loading,
  };
}
