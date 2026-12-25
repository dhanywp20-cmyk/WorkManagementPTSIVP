'use client';

import { useState, useCallback, useEffect } from 'react';
import { supabase } from '@/lib/supabase/klien';
import { logAudit } from '@/lib/audit/catat';
import { pesanGalat } from '@/lib/galat/pesan';
import { KPIPeriodSnapshot, hitungSkorKPI, MN, KPIUser, KPIMember, KPISettings, type Scope } from '../shared';
import { pesanGagalKpi } from './useSumberKpi';

export interface SnapshotKpiParams {
  scope: Scope;
  scopeReady: boolean;
  currentUser: KPIUser | null;
  kpiSettings: KPISettings;
  kpiMembers: KPIMember[];
  kpiStartMonth: number;
  kpiPeriodLen: '6m' | '1y';
  kpiYear: number;
}

export function useSnapshotKpi({ scope, scopeReady, currentUser, kpiSettings, kpiMembers, kpiStartMonth, kpiPeriodLen, kpiYear }: SnapshotKpiParams) {
  const [kpiSnapshots, setKpiSnapshots] = useState<KPIPeriodSnapshot[]>([]);
  const [showStartKPI, aturShowStartKPI] = useState(false);
  const [savingSnapshot, setSavingSnapshot] = useState(false);
  const [galatSnapshot, setGalatSnapshot] = useState('');
  const [expandedSnapshot, setExpandedSnapshot] = useState<string | null>(null);
  const [selectedSnapMember, setSelectedSnapMember] = useState<string | null>(null);

  const fetchKPISnapshots = useCallback(async () => {
    try {
      let q = supabase.from('kpi_period_snapshots').select('*').order('created_at', { ascending: false });
      if (scope.kind === 'pts_sup') q = q.eq('team_type', scope.ptsTeamType ?? '');
      const { data } = await q;
      setKpiSnapshots((data ?? []) as KPIPeriodSnapshot[]);
    } catch {  }
  }, [scope]);

  useEffect(() => {
    if (scopeReady && scope.kind !== 'none') fetchKPISnapshots();
  }, [fetchKPISnapshots, scopeReady, scope]);

  const saveKPISnapshot = useCallback(async () => {
    if (!currentUser) return;
    setSavingSnapshot(true);
    setGalatSnapshot('');
    try {
      const _s = kpiSettings;
      const membersJson = kpiMembers.map(m => {
        const { tickScore, bastScore, lcScore, rndScore, finalKPI, kpiDasar, faktorLC } = hitungSkorKPI(m, _s);
        return {
          id: m.id, name: m.name, jabatan: m.jabatan, team_type: m.team_type,
          ticketsHandled: m.ticketsHandled, ticketsSolved: m.ticketsSolved, ticketsOverdue: m.ticketsOverdue,
          lcAttempts: m.lcAttempts, lcAvgScore: m.lcAvgScore, lcPassed: m.lcPassed,
          formReviewTotal: m.formReviewTotal, formReviewLowRating: m.formReviewLowRating, techNotesApproved: m.techNotesApproved,
          tickScore: Math.round(tickScore * 100), bastScore: Math.round(bastScore * 100),
          lcScore: Math.round(lcScore * 100), rndScore: Math.round(rndScore * 100), finalKPI,
          kpiDasar, faktorLC: Math.round(faktorLC * 1000) / 1000,
          lcSesiWajib: m.lcTahunan?.wajib ?? 0, lcSesiLulus: m.lcTahunan?.lulus ?? 0,
        };
      });
      const endMonth = Math.min(kpiStartMonth + (kpiPeriodLen === '6m' ? 5 : 11), 12);
      const snapshotLabel = `${MN[kpiStartMonth - 1]}–${MN[endMonth - 1]} ${kpiYear}`;
      const { data: snapInserted, error: galatSimpan } = await supabase.from('kpi_period_snapshots').insert({
        period_label: snapshotLabel,
        year: kpiYear, period: kpiPeriodLen, start_month: kpiStartMonth, end_month: endMonth,
        team_type: scope.kind === 'pts_sup' ? scope.ptsTeamType ?? 'all' : 'all',
        created_by: currentUser.full_name, members_json: membersJson, settings_json: _s,
      }).select('id').single();
      if (galatSimpan || !snapInserted?.id) {
        setGalatSnapshot('Snapshot KPI gagal disimpan: ' + (galatSimpan ? pesanGagalKpi(galatSimpan) : 'tidak ada data yang tersimpan.'));
        return;
      }
      const memberRows = membersJson.map(m => ({
        snapshot_id: snapInserted.id,
        member_id: m.id, name: m.name, jabatan: m.jabatan, team_type: m.team_type,
        tickets_handled: m.ticketsHandled, tickets_solved: m.ticketsSolved, tickets_overdue: m.ticketsOverdue,
        lc_attempts: m.lcAttempts, lc_avg_score: m.lcAvgScore, lc_passed: m.lcPassed,
        form_review_total: m.formReviewTotal, form_review_low: m.formReviewLowRating,
        tech_notes_approved: m.techNotesApproved,
        tick_score: m.tickScore, bast_score: m.bastScore,
        lc_score: m.lcScore, rnd_score: m.rndScore, final_kpi: m.finalKPI,
      }));
      void supabase.from('kpi_snapshot_members').insert(memberRows);
      void logAudit({ user_id: currentUser.id, user_name: currentUser.full_name ?? '', action: 'create', module: 'kpi-team', notes: `Snapshot KPI ${snapshotLabel}` });
      await fetchKPISnapshots();
      aturShowStartKPI(false);
    } catch (e) {
      setGalatSnapshot('Snapshot KPI gagal disimpan: ' + pesanGalat(e));
    }
    finally { setSavingSnapshot(false); }
  }, [currentUser, kpiSettings, kpiMembers, kpiStartMonth, kpiPeriodLen, kpiYear, scope, fetchKPISnapshots]);

  return {
    kpiSnapshots, showStartKPI, aturShowStartKPI, savingSnapshot, galatSnapshot, setGalatSnapshot, expandedSnapshot,
    setExpandedSnapshot, selectedSnapMember, setSelectedSnapMember, saveKPISnapshot,
  };
}
