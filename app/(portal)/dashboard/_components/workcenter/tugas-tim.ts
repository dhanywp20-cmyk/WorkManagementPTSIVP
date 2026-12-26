import { akhirPekan } from '@/lib/kpi/kinerja-tim';
import { ASSIGNABLE_PTS_TEAMS } from '@/lib/pengguna/tim';
import { supabase } from '@/lib/supabase/klien';
import type { User } from '../shared';
import { tanggalWIB } from '../widgets/daftar-tim';
import { ambilLibur } from '../widgets/hari-libur';
import { isAdminRole, isTeamMember } from '../widgets/permissions';
import { agendaJadwal, agendaTiket, tambahHari, type BarisJadwalSaya, type BarisTiketSaya } from './susun-agenda';
import { kumpulkan, wajib, type ActionItem, type HasilTugas } from './tipe-agenda';
import { tugasChecklist } from './tugas-checklist';
import { antreanAssignDesain, tugasPiket, tugasRequestDesain } from './tugas-lintas-menu';

async function jadwalSaya(username: string, hari: string, batas: string): Promise<ActionItem[]> {
  const data = await wajib(supabase.from('reminders').select('id, project_name, due_date, batch_id')
    .eq('assigned_to', username).eq('status', 'pending').order('due_date', { ascending: true }).limit(300));
  return agendaJadwal((data ?? []) as BarisJadwalSaya[], hari, batas);
}

async function tiketSaya(namaLengkap: string, hari: string): Promise<ActionItem[]> {
  const data = await wajib(supabase.from('tickets')
    .select('id, project_name, issue_case, status, date, created_at, overdue_settings(ticket_id, due_date, due_hours, created_at)')
    .eq('assign_name', namaLengkap).not('is_deleted', 'is', true).not('status', 'in', '("Solved","Cancelled","Rejected")')
    .order('created_at', { ascending: true }).limit(200));
  return agendaTiket((data ?? []) as unknown as BarisTiketSaya[], hari);
}

async function hariLibur(mulai: string, akhir: string): Promise<Set<string>> {
  return new Set(await wajib(ambilLibur(mulai, akhir)) ?? []);
}

const wajibLapor = (user: User) => isTeamMember(user) && (ASSIGNABLE_PTS_TEAMS as readonly string[]).includes(user.team_type ?? '');

async function laporanHariIni(user: User, libur: Promise<Set<string>>): Promise<ActionItem[]> {
  const hari = tanggalWIB();
  if (!wajibLapor(user) || akhirPekan(hari) || (await libur).has(hari)) return [];
  const data = await wajib(supabase.from('daily_reports').select('id').eq('user_id', user.id).eq('report_date', hari).limit(1));
  if (data?.length) return [];
  return [{
    id: 'daily-report-today', urgency: 'pending', icon: '📈', title: 'Daily Report hari ini belum diisi',
    subtitle: 'Isi sebelum jam kerja berakhir', menuKey: 'daily-report', isToday: true, date: hari,
  }];
}

export function muatTugasTim(user: User, hari: string): Promise<HasilTugas> {
  const batas = tambahHari(hari, 5);
  const libur = hariLibur(tanggalWIB(-1), batas);
  return kumpulkan([
    ['Request Design', tugasRequestDesain(user, hari, batas)],
    ['Antrean request design', antreanAssignDesain(user.id, isAdminRole(user))],
    ['Piket', tugasPiket(user.id, hari, batas, libur)],
    ['Jadwal', jadwalSaya(user.username, hari, batas)],
    ['Tiket', tiketSaya(user.full_name, hari)],
    ['Daily Report', laporanHariIni(user, libur)],
    ['Project Progress', tugasChecklist(user.id, hari, tambahHari(hari, 3))],
  ]);
}
