'use client';

import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/lib/supabase/klien';
import { isPimpinan } from '@/lib/pengguna/pimpinan';
import { getSession, startSessionWatcher } from '@/lib/auth/sesi';
import { hasFullAccess } from '@/lib/pengguna/wewenang';
import type { User, Tab, Stats, TicketRow, ReminderRow, ProjectRow } from './tipe';
import { useAuditLog } from './useAuditLog';
import { tiketLewatTenggat } from '@/lib/tiket/tenggat';
import { tanggalLokal } from '@/lib/umum/tanggal-lokal';
import { satuPerJadwal } from '@/lib/jadwal/sebatch';

export interface AnalyticsPlatformKonteks {
  injectedUser: User | undefined;
  controlledTab: Tab | undefined;
  onTabChange: ((tab: Tab) => void) | undefined;
}

export function useAnalyticsPlatform({ injectedUser, controlledTab, onTabChange }: AnalyticsPlatformKonteks) {
  const [user,    setUser]    = useState<User | null>(injectedUser ?? null);
  const [auth,    setAuth]    = useState<'checking' | 'ok' | 'denied'>(injectedUser ? 'ok' : 'checking');
  const [tabState, setTabState] = useState<Tab>('kpi');
  const [diLuarBingkai, setDiLuarBingkai] = useState(false);
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => { try { setDiLuarBingkai(window.self === window.top); } catch {  } }, []);
  const tab = controlledTab ?? tabState;
  const lihatPemakaian = hasFullAccess(user);
  const setTab = (t: Tab) => { onTabChange?.(t); if (controlledTab === undefined) setTabState(t); };
  const [stats,   setStats]   = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);
  const [gagalRingkasan, setGagalRingkasan] = useState(false);

  const audit = useAuditLog(auth === 'ok' && tab === 'audit');
  const perluRingkasan = controlledTab === undefined;

  useEffect(() => {
    if (injectedUser) { setUser(injectedUser); setAuth('ok'); return; }
    const u = getSession<User>();
    if (!u) { const tgt = window.top !== window ? window.top : window; if (tgt) tgt.location.href = '/dashboard'; return; }
    const r = (u.role ?? '').toLowerCase();
    const ok = ['admin','superadmin'].includes(r) || r === 'team' || isPimpinan(u);
    setUser(u); setAuth(ok ? 'ok' : 'denied');
    return startSessionWatcher();
  }, [injectedUser]);

  const today = tanggalLokal();

  const loadStats = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    try {
      const [tRes, rRes, pRes, uRes] = await Promise.all([
        supabase.from('tickets').select('id,project_name,assign_name,status,date,created_at,overdue_settings(ticket_id,due_date,due_hours,created_at)')
          .not('is_deleted', 'is', true).not('status', 'in', '("Solved","Cancelled","Rejected")').order('created_at',{ascending:false}).limit(500),
        supabase.from('reminders').select('id,project_name,notes,due_date,status,assign_name,assigned_to,category,created_at,batch_id').not('status','in','("done","cancelled")').order('created_at',{ascending:false}).limit(500),
        supabase.from('project_requests').select('id,project_name,sales_name,status,created_at').not('is_deleted', 'is', true).in('status',['pending','approved','in_progress']).order('created_at',{ascending:false}).limit(500),
        supabase.from('users').select('id',{count:'exact',head:true}).eq('team_type','Pending Approval'),
      ]);
      const galat = [tRes, rRes, pRes, uRes].find(r => r.error)?.error;
      if (galat) throw galat;
      const tickets   = (tRes.data ?? []) as unknown as TicketRow[];
      const reminders = (rRes.data ?? []) as ReminderRow[];
      const projects  = (pRes.data ?? []) as ProjectRow[];
      const overdueTickets   = tickets.filter(t => t.status === 'Overdue' || tiketLewatTenggat(t, [t.overdue_settings ?? []].flat()));
      const jadwalUnik       = satuPerJadwal(reminders);
      const pendingReminders = jadwalUnik.filter(r => !r.assigned_to || r.assigned_to === '');
      const pendingProjects  = projects.filter(p => p.status === 'pending');
      const myTickets        = tickets.filter(t => t.assign_name === user.full_name);
      const myToday          = reminders.filter(r => r.assign_name === user.full_name && r.due_date === today);
      const activity = [
        ...tickets.slice(0,4).map(t => ({ id:t.id, label:t.project_name, sub:`🎫 ${t.assign_name} · ${t.status}`, time:t.created_at, dot:'#dc2626' })),
        ...jadwalUnik.filter(r=>r.assign_name).slice(0,4).map(r => ({ id:r.id, label:r.project_name, sub:`📅 ${r.category} · ${r.assign_name}`, time:r.created_at, dot:'#2563eb' })),
      ].sort((a,b) => new Date(b.time).getTime()-new Date(a.time).getTime()).slice(0,8);
      setStats({
        ticketOpen: tickets.length, ticketOverdue: overdueTickets.length,
        reminderPending: pendingReminders.length, projectPending: pendingProjects.length,
        userPending: (uRes).count ?? 0,
        overdueTickets: overdueTickets.slice(0,6), pendingReminders: pendingReminders.slice(0,6),
        pendingProjects: pendingProjects.slice(0,6),
        myOpenTickets: myTickets.slice(0,6), myTodayReminders: myToday.slice(0,6),
        activity,
      });
      setGagalRingkasan(false);
    } catch (e) { console.error('[command-center]', e); setGagalRingkasan(true); }
    setLoading(false);
  }, [user, today]);

  useEffect(() => {
    if (auth !== 'ok' || !user) return;
    if (!perluRingkasan) return;
    loadStats();
    const chs = [
      supabase.channel('cc-t').on('postgres_changes',{event:'*',schema:'public',table:'tickets'},loadStats).subscribe(),
      supabase.channel('cc-r').on('postgres_changes',{event:'*',schema:'public',table:'reminders'},loadStats).subscribe(),
      supabase.channel('cc-p').on('postgres_changes',{event:'*',schema:'public',table:'project_requests'},loadStats).subscribe(),
    ];
    let poll: ReturnType<typeof setInterval> | null = null;
    const mulaiPolling = () => { if (!poll) poll = setInterval(loadStats, 120_000); };
    const hentikanPolling = () => { if (poll) { clearInterval(poll); poll = null; } };
    const saatVisibilitasBerubah = () => {
      if (document.visibilityState === 'hidden') { hentikanPolling(); return; }
      loadStats();
      mulaiPolling();
    };
    if (document.visibilityState !== 'hidden') mulaiPolling();
    document.addEventListener('visibilitychange', saatVisibilitasBerubah);

    return () => {
      chs.forEach(c => supabase.removeChannel(c));
      document.removeEventListener('visibilitychange', saatVisibilitasBerubah);
      hentikanPolling();
    };
  }, [auth, user, loadStats, perluRingkasan]);

  const fmtD  = (d: string) => { if (!d) return '—'; try { return new Date(d).toLocaleDateString('id-ID',{day:'2-digit',month:'short',year:'numeric'}); } catch { return d; } };
  const rel   = (d: string) => {
    if (!d) return '';
    const m=Math.floor((Date.now()-new Date(d).getTime())/60000);
    if(m<1)return 'Baru';
    if(m<60)return `${m}m`;
    const h=Math.floor(m/60);
    if(h<24)return `${h}j`;
    return `${Math.floor(h/24)}h`;
  };
  const greeting = () => { const h = new Date().getHours(); return h<11?'Selamat Pagi':h<15?'Selamat Siang':h<18?'Selamat Sore':'Selamat Malam'; };

  const totalAlerts = (stats?.ticketOverdue ?? 0) + (stats?.reminderPending ?? 0) + (stats?.userPending ?? 0);

  return { auth, user, tab, setTab, totalAlerts, lihatPemakaian, loadStats, greeting, loading, stats, gagalRingkasan, fmtD, rel, audit, diLuarBingkai };
}
