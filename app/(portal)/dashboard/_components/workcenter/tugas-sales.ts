import { keadaanJadwal } from '@/lib/checklist/inti';
import { supabase } from '@/lib/supabase/klien';
import type { User } from '../shared';
import { selisihHari } from './susun-agenda';
import { kumpulkan, wajib, type ActionItem, type HasilTugas } from './tipe-agenda';
import { tugasReviewInternal } from './tugas-lintas-menu';

async function jadwalSales(user: User, hari: string): Promise<ActionItem[]> {
  const data = await wajib(supabase.from('reminders')
    .select('id, project_name, due_date, status, rejection_reason, sales_name, created_by')
    .or(`sales_name.eq.${user.full_name},created_by.eq.${user.username}`)
    .order('due_date', { ascending: true }).limit(60));
  return (data ?? []).flatMap((r): ActionItem[] => {
    if (r.status === 'cancelled' && r.rejection_reason) {
      return [{
        id: `rem-rej-${r.id}`, urgency: 'urgent', icon: '⛔', title: r.project_name, subtitle: `Ditolak: ${r.rejection_reason}`,
        menuKey: 'reminder-schedule', isToday: false, date: null,
      }];
    }
    if (r.status !== 'pending' || !r.due_date) return [];
    const diff = selisihHari(hari, r.due_date);
    if (diff > 5) return [];
    return [{
      id: `rem-${r.id}`, urgency: diff < 0 ? 'urgent' : diff === 0 ? 'pending' : 'upcoming', icon: '🗓️', title: r.project_name,
      subtitle: diff < 0 ? `Jadwal terlambat ${Math.abs(diff)} hari` : diff === 0 ? 'Jadwal hari ini' : `${diff} hari lagi`,
      menuKey: 'reminder-schedule', isToday: diff === 0, date: r.due_date,
    }];
  });
}

async function tiketSales(user: User, hari: string): Promise<ActionItem[]> {
  const data = await wajib(supabase.from('tickets')
    .select('id, project_name, issue_case, status, date, created_by, sales_name')
    .or(`created_by.eq.${user.username},sales_name.eq.${user.full_name}`)
    .neq('status', 'Solved').order('date', { ascending: true }).limit(20));
  return (data ?? []).map((t): ActionItem => ({
    id: `tix-${t.id}`, urgency: 'pending', icon: '🎫', title: t.issue_case || t.project_name, subtitle: 'Ticket masih berjalan',
    menuKey: 'ticket-troubleshooting', isToday: t.date === hari, date: t.date,
  }));
}

async function proyekSales(user: User, hari: string): Promise<ActionItem[]> {
  const data = await wajib(supabase.from('checklist_proyek').select('id, nama, status, target_date, sales_name')
    .eq('sales_name', user.full_name).neq('status', 'done').limit(80));
  return (data ?? []).flatMap((p): ActionItem[] => {
    const j = keadaanJadwal(p.target_date, false, hari);
    if (j.keadaan !== 'terlambat' && j.keadaan !== 'dekat') return [];
    return [{
      id: `proj-${p.id}`, urgency: j.keadaan === 'terlambat' ? 'urgent' : 'pending', icon: '📊', title: p.nama, subtitle: j.label,
      menuKey: 'project-progress', isToday: j.label === 'Target hari ini', date: p.target_date,
    }];
  });
}

export function muatTugasSales(user: User, hari: string): Promise<HasilTugas> {
  return kumpulkan([
    ['Review design', tugasReviewInternal(user.id)],
    ['Jadwal', jadwalSales(user, hari)],
    ['Tiket', tiketSales(user, hari)],
    ['Project Progress', proyekSales(user, hari)],
  ]);
}
