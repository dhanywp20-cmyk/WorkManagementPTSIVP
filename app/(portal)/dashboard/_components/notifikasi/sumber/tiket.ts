import { supabase } from '@/lib/supabase/klien';
import type { NotificationItem } from '../../shared';
import { gabungUnik, type LingkupNotif } from './lingkup';

interface BarisTiket { id: string; project_name: string | null; created_at: string | null }

const KOLOM = 'id, project_name, issue_case, assign_name, status, created_at';

const keNotif = (t: BarisTiket, subtitle: string): NotificationItem => ({
  id: t.id, type: 'ticket', title: t.project_name ?? '', subtitle, time: t.created_at,
  url: '/ticketing', internalUrl: '/ticketing', menuTitle: 'Ticket Troubleshooting',
});

async function tiketAdmin({ dalamLingkup }: LingkupNotif) {
  const { data } = await supabase.from('tickets').select(KOLOM)
    .neq('status', 'Solved').order('created_at', { ascending: false }).limit(50);
  return (data ?? []).filter(t => dalamLingkup(t.assign_name)).map(t => keNotif(t, `${t.status} · ${t.issue_case}`));
}

async function tiketDivisiIVP({ pengguna }: LingkupNotif) {
  const { data: peta } = await supabase.from('division_ivp_mappings').select('sales_division').eq('ivp_id', pengguna.id);
  const divisi = (peta ?? []).map(m => m.sales_division as string);
  if (!divisi.length) return [];
  const { data } = await supabase.from('tickets')
    .select('id, project_name, issue_case, assign_name, status, created_at, sales_division')
    .in('sales_division', divisi).neq('status', 'Solved')
    .order('created_at', { ascending: false }).limit(50);
  return (data ?? []).map(t => keNotif(t, `${t.status} · ${t.issue_case} · ${t.sales_division}`));
}

async function tiketBuatanSendiri({ pengguna }: LingkupNotif) {
  const { data } = await supabase.from('tickets').select(KOLOM)
    .neq('status', 'Solved').eq('created_by', pengguna.username)
    .order('created_at', { ascending: false }).limit(30);
  return (data ?? []).map(t => keNotif(t, `${t.status} · ${t.issue_case}`));
}

async function tiketServices({ namaPenanggung }: LingkupNotif) {
  const { data } = await supabase.from('tickets')
    .select('id, project_name, issue_case, assign_name, status, services_status, created_at')
    .in('assign_name', namaPenanggung).neq('services_status', 'Solved').not('services_status', 'is', null)
    .order('created_at', { ascending: false }).limit(30);
  return (data ?? []).map(t => keNotif(t, `Svc: ${t.services_status} · ${t.issue_case}`));
}

async function tiketPerluDitugaskan(idSupervisor: string) {
  try {
    const { data } = await supabase.from('tickets')
      .select('id, project_name, issue_case, assign_name, status, created_at, routing_status, assigned_supervisor_id')
      .eq('assigned_supervisor_id', idSupervisor).eq('routing_status', 'supervisor_assign')
      .not('status', 'in', '("Solved","Cancelled","Rejected")')
      .order('created_at', { ascending: false }).limit(30);
    return data ?? [];
  } catch { return []; }
}

async function tiketTim({ pengguna, namaPenanggung }: LingkupNotif) {
  const { data: ditangani } = await supabase.from('tickets').select(KOLOM)
    .in('assign_name', namaPenanggung).neq('status', 'Solved')
    .order('created_at', { ascending: false }).limit(30);
  const perluDitugaskan = await tiketPerluDitugaskan(pengguna.id);
  const idPerluDitugaskan = new Set(perluDitugaskan.map(t => t.id));
  return gabungUnik(perluDitugaskan, ditangani).map(t => keNotif(t,
    idPerluDitugaskan.has(t.id) ? `🎯 Perlu di-assign ke tim · ${t.issue_case}` : `${t.status} · ${t.issue_case}`));
}

export async function muatNotifTiket(l: LingkupNotif): Promise<NotificationItem[] | null> {
  if (l.admin) return tiketAdmin(l);
  if (l.peran === 'guest') return l.pengguna.sales_division === 'IVP' ? tiketDivisiIVP(l) : tiketBuatanSendiri(l);
  if (l.peran === 'team' || l.peran === 'team_pts') return l.kelompok === 'Team Services' ? tiketServices(l) : tiketTim(l);
  return null;
}
