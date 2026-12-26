'use client';


import type { RekapLCTahunan } from '@/lib/kuis/kpi-lc-tahunan';
import { teksDurasi } from '@/lib/kpi/waktu-tiket';
import { WARNA_STATUS_TICKET } from '@/lib/tampilan/token';
import { tanggalLokal } from '@/lib/umum/tanggal-lokal';

export interface KPIUser {
  id: string; full_name: string; role: string;
  team_type?: string; jabatan?: string; allowed_menus?: string[];
  access_level?: string;
}

export interface KPIMember {
  id: string; name: string; team_type: string; jabatan: string;
  ticketsHandled: number; ticketsSolved: number; ticketsOverdue: number; ticketsSolvedLate?: number; avgResolutionDays: number | null;
  remindersAssigned: number; remindersDone: number;
  lcAttempts: number; lcAvgScore: number; lcPassed: number;
  lcScores: number[];
  piketFilled: number; ticketAvgResponseHours: number;
  formReviewTotal: number;
  formReviewLowRating: number;
  techNotesApproved: number;
  monthlyTickets: number[];
  lcTahunan?: RekapLCTahunan;
}

export type KPISettings = {
  lcMinScore: number;
  rndTarget: number;
  ticketOverdueWeight: number;
  bastWeight: number;
  lcWeight: number;
  rndWeight: number;
  wajibTotal100: boolean;
};

export const DEFAULT_KPI_SETTINGS: KPISettings = {
  lcMinScore: 70, rndTarget: 2,
  ticketOverdueWeight: 0.20, bastWeight: 0.40, lcWeight: 0.30, rndWeight: 0.10,
  wajibTotal100: true,
};

export const totalBobotKpi = (s: KPISettings) =>
  Math.round((s.ticketOverdueWeight + s.bastWeight + s.lcWeight + s.rndWeight) * 100);

export function pesanBobotKpi(s: KPISettings): string | null {
  const total = totalBobotKpi(s);
  return s.wajibTotal100 !== false && total !== 100
    ? `Total bobot ${total}% - harus tepat 100%. Sesuaikan bobot, atau matikan "Wajib total 100%".`
    : null;
}

export interface KPIPeriodSnapshot {
  id: string;
  period_label: string;
  year: number;
  period: '6m' | '1y';
  start_month: number;
  end_month: number;
  team_type: string;
  created_at: string;
  created_by: string;
  members_json: {
    id: string; name: string; jabatan: string; team_type: string;
    ticketsHandled: number; ticketsSolved: number; ticketsOverdue: number;
    lcAttempts: number; lcAvgScore: number; lcPassed: number;
    formReviewTotal: number; formReviewLowRating: number; techNotesApproved: number;
    tickScore: number; bastScore: number; lcScore: number; rndScore: number;
    finalKPI: number;
    kpiDasar?: number; faktorLC?: number; lcSesiWajib?: number; lcSesiLulus?: number;
  }[];
  settings_json?: {
    lcMinScore: number; rndTarget: number; ticketOverdueWeight: number;
    bastWeight: number; lcWeight: number; rndWeight: number;
  } | null;
}

export interface Scope {
  kind: 'admin' | 'pts_sup' | 'team' | 'none';
  ptsTeamType?: string;
}

export type PeriodKey = 'Minggu Ini' | 'Bulan Ini' | '3 Bulan' | '6 Bulan' | '1 Tahun';

export type SortKey = 'name' | 'tickets' | 'solved' | 'solveRate' | 'avgDays' | 'remRate' | 'lcScore' | 'piket';

export type SortDir = 'asc' | 'desc';

export function hitungSkorKPI(m: KPIMember, s: KPISettings) {
  const lcFailed  = m.lcScores.filter(sc => sc < s.lcMinScore).length;
  const tickScore = m.ticketsHandled > 0 ? Math.max(0, 1 - m.ticketsOverdue / Math.max(m.ticketsHandled, 1)) : 0;
  const bastScore = m.formReviewTotal === 0 ? 0 : m.formReviewLowRating === 0 ? 1 : Math.max(0, 1 - m.formReviewLowRating / Math.max(m.formReviewTotal, 1));
  const lcScore   = m.lcAttempts === 0 ? 0 : Math.max(0, 1 - lcFailed / Math.max(m.lcAttempts, 1));
  const rndScore  = m.techNotesApproved >= s.rndTarget ? 1 : m.techNotesApproved / Math.max(s.rndTarget, 1);
  const dasarMentah = (s.ticketOverdueWeight * tickScore + s.bastWeight * bastScore + s.lcWeight * lcScore + s.rndWeight * rndScore) * 100;
  const faktorLC  = m.lcTahunan?.faktor ?? 1;
  const kpiDasar  = Math.round(dasarMentah);
  const finalKPI  = Math.round(dasarMentah * faktorLC);
  return { lcFailed, tickScore, bastScore, lcScore, rndScore, kpiDasar, faktorLC, finalKPI, potonganLC: kpiDasar - finalKPI };
}

export const PERIODS: PeriodKey[] = ['Minggu Ini', 'Bulan Ini', '3 Bulan', '6 Bulan', '1 Tahun'];

export const PERIOD_EMOJI: Record<PeriodKey, string> = {
  'Minggu Ini': '📅', 'Bulan Ini': '🗓️', '3 Bulan': '📆', '6 Bulan': '🗃️', '1 Tahun': '📊',
};

export const TEAM_COLORS: Record<string, string> = {
  'Team PTS IVP': '#0284c7', 'Team PTS UMP': '#7c3aed', 'Team PTS MVI': '#0d9488',
};

const WARNA_CADANGAN = ['#c2410c', '#4d7c0f', '#be185d', '#0f766e', '#4338ca', '#a16207'];

export function warnaTim(teamType: string | null | undefined): string {
  const t = (teamType ?? '').trim();
  if (!t) return '#64748b';
  if (TEAM_COLORS[t]) return TEAM_COLORS[t];
  let jumlah = 0;
  for (let i = 0; i < t.length; i++) jumlah = (jumlah + t.charCodeAt(i)) % 9973;
  return WARNA_CADANGAN[jumlah % WARNA_CADANGAN.length];
}

export const STATUS_COLORS: Record<string, string> = WARNA_STATUS_TICKET;

export const MONTHS = ['Jan','Feb','Mar','Apr','Mei','Jun','Jul','Agu','Sep','Okt','Nov','Des'];

export const MN     = ['Jan','Feb','Mar','Apr','Mei','Jun','Jul','Agt','Sep','Okt','Nov','Des'];

export const KPI_COLOR = '#0369a1';

export function fmt(d: Date): string { return tanggalLokal(d); }

export function getPeriodRange(period: PeriodKey) {
  const now = new Date();
  if (period === 'Minggu Ini') {
    const dow = now.getDay();
    const mon = new Date(now); mon.setDate(now.getDate() + (dow === 0 ? -6 : 1 - dow)); mon.setHours(0,0,0,0);
    const sun = new Date(mon); sun.setDate(mon.getDate() + 6);
    const pMon = new Date(mon); pMon.setDate(mon.getDate() - 7);
    const pSun = new Date(pMon); pSun.setDate(pMon.getDate() + 6);
    return { start: fmt(mon), end: fmt(sun), prevStart: fmt(pMon), prevEnd: fmt(pSun) };
  }
  if (period === 'Bulan Ini') {
    const s = new Date(now.getFullYear(), now.getMonth(), 1);
    const e = new Date(now.getFullYear(), now.getMonth() + 1, 0);
    const ps = new Date(now.getFullYear(), now.getMonth() - 1, 1);
    const pe = new Date(now.getFullYear(), now.getMonth(), 0);
    return { start: fmt(s), end: fmt(e), prevStart: fmt(ps), prevEnd: fmt(pe) };
  }
  if (period === '3 Bulan') {
    const e = new Date(now.getFullYear(), now.getMonth() + 1, 0);
    const s = new Date(now.getFullYear(), now.getMonth() - 2, 1);
    const pe = new Date(s); pe.setDate(pe.getDate() - 1);
    const ps = new Date(pe.getFullYear(), pe.getMonth() - 2, 1);
    return { start: fmt(s), end: fmt(e), prevStart: fmt(ps), prevEnd: fmt(pe) };
  }
  if (period === '6 Bulan') {
    const e = new Date(now.getFullYear(), now.getMonth() + 1, 0);
    const s = new Date(now.getFullYear(), now.getMonth() - 5, 1);
    const pe = new Date(s); pe.setDate(pe.getDate() - 1);
    const ps = new Date(pe.getFullYear(), pe.getMonth() - 5, 1);
    return { start: fmt(s), end: fmt(e), prevStart: fmt(ps), prevEnd: fmt(pe) };
  }
  const s = new Date(now.getFullYear(), 0, 1);
  const e = new Date(now.getFullYear(), 11, 31);
  const ps = new Date(now.getFullYear() - 1, 0, 1);
  const pe = new Date(now.getFullYear() - 1, 11, 31);
  return { start: fmt(s), end: fmt(e), prevStart: fmt(ps), prevEnd: fmt(pe) };
}

export const teksRataPenyelesaian = (hari: number | null) => (hari === null ? '—' : teksDurasi(hari * 24));

export function progressColor(pct: number): string {
  if (pct >= 90) return '#10b981';
  if (pct >= 70) return '#f59e0b';
  return '#ef4444';
}

export const MONTHS_ID = ['Jan','Feb','Mar','Apr','Mei','Jun','Jul','Agu','Sep','Okt','Nov','Des'];
