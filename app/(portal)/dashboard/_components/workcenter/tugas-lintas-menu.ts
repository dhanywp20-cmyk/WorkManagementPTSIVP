import { supabase } from '@/lib/supabase/klien';
import { tanggalLokal } from '@/lib/umum/tanggal-lokal';
import type { ActionItem } from './useWorkQueue';

export function selisihHari(a: string, b: string): number {
  const [ay, am, ad] = a.split('-').map(Number);
  const [by, bm, bd] = b.split('-').map(Number);
  return Math.round((Date.UTC(by, bm - 1, bd) - Date.UTC(ay, am - 1, ad)) / 86400000);
}

export function tambahHari(base: string, n: number): string {
  const [y, m, d] = base.split('-').map(Number);
  const dt = new Date(y, m - 1, d + n);
  return `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}-${String(dt.getDate()).padStart(2, '0')}`;
}

const DIKERJAKAN = ['approved', 'in_progress'];
const MENU_DESAIN = 'form-require-project';

interface BarisRequest { id: string; project_name: string; status: string | null; due_date: string | null }

function itemDesain(id: string, judul: string, status: string, due: string | null, hari: string, batas: string): ActionItem | null {
  const baru = status === 'approved';
  if (!due || due > batas) {
    if (!baru) return null;
    return { id, urgency: 'pending', icon: '🏗️', title: judul, subtitle: 'Request design baru di-assign · belum dimulai', menuKey: MENU_DESAIN, isToday: false, date: due };
  }
  const diff = selisihHari(hari, due);
  return {
    id, urgency: diff < 0 ? 'urgent' : diff === 0 || baru ? 'pending' : 'upcoming', icon: '🏗️', title: judul,
    subtitle: diff < 0 ? `Request design terlambat ${-diff} hari` : diff === 0 ? 'Tenggat request design hari ini' : `Tenggat request design ${diff} hari lagi`,
    menuKey: MENU_DESAIN, isToday: diff === 0, date: due,
  };
}

const tanggal = (v: string | null | undefined) => (v ? v.slice(0, 10) : null);
const tanggalDariWaktu = (v: string | null | undefined) => {
  const d = v ? new Date(v) : null;
  return d && !Number.isNaN(d.getTime()) ? tanggalLokal(d) : null;
};

export async function tugasRequestDesain(user: { id: string; full_name: string }, hari: string, batas: string): Promise<ActionItem[]> {
  try {
    const kolom = 'id, project_name, status, due_date';
    const [{ data: lewatId }, { data: lewatNama }] = await Promise.all([
      supabase.from('project_requests').select(kolom).eq('assign_user_id', user.id).in('status', DIKERJAKAN).limit(20),
      supabase.from('project_requests').select(kolom).is('assign_user_id', null).eq('assign_name', user.full_name).in('status', DIKERJAKAN).limit(20),
    ]);
    return ([...(lewatId ?? []), ...(lewatNama ?? [])] as BarisRequest[])
      .map(r => itemDesain(`rd-${r.id}`, r.project_name, r.status ?? '', tanggalDariWaktu(r.due_date), hari, batas))
      .filter((x): x is ActionItem => x !== null);
  } catch {
    return [];
  }
}

export async function antreanAssignDesain(userId: string, admin: boolean): Promise<ActionItem[]> {
  try {
    const [semua, supervisor] = await Promise.all([
      admin ? supabase.from('project_requests').select('id', { count: 'exact', head: true }).eq('status', 'pending') : Promise.resolve({ count: 0 }),
      supabase.from('project_requests').select('id', { count: 'exact', head: true })
        .eq('status', 'pending').eq('routing_status', 'supervisor_assign').eq('assigned_supervisor_id', userId),
    ]);
    const hasil: ActionItem[] = [];
    const nSup = supervisor.count ?? 0;
    const nSemua = semua.count ?? 0;
    if (nSup > 0) {
      hasil.push({ id: 'rd-supervisor', urgency: 'urgent', icon: '🏗️', title: `${nSup} request design dialihkan ke Anda`,
        subtitle: 'Pilih handler Tim PTS', menuKey: MENU_DESAIN, isToday: false, date: null });
    } else if (nSemua > 0) {
      hasil.push({ id: 'rd-antrean', urgency: 'pending', icon: '🏗️', title: `${nSemua} request design menunggu assign`,
        subtitle: 'Setujui & pilih handler Tim PTS', menuKey: MENU_DESAIN, isToday: false, date: null });
    }
    return hasil;
  } catch {
    return [];
  }
}

export async function tugasReviewInternal(userId: string): Promise<ActionItem[]> {
  try {
    const { data } = await supabase.from('project_requests').select('id, project_name')
      .eq('internal_sales_id', userId).eq('routing_status', 'internal_review').eq('status', 'pending')
      .is('internal_approved_at', null).limit(10);
    return ((data ?? []) as { id: string; project_name: string }[]).map(r => ({
      id: `rd-review-${r.id}`, urgency: 'pending' as const, icon: '📝', title: r.project_name,
      subtitle: 'Request design menunggu review Anda', menuKey: MENU_DESAIN, isToday: false, date: null,
    }));
  } catch {
    return [];
  }
}

export async function tugasPiket(userId: string, hari: string, batas: string): Promise<ActionItem[]> {
  try {
    const { data } = await supabase.from('piket_schedules').select('id, day_date, tamu_instansi')
      .gte('day_date', hari).lte('day_date', batas)
      .eq('pic->>user_id', userId)
      .order('day_date', { ascending: true }).limit(6);
    return ((data ?? []) as { id: string; day_date: string | null; tamu_instansi: string | null }[]).flatMap(p => {
      const tgl = tanggal(p.day_date);
      if (!tgl) return [];
      const diff = selisihHari(hari, tgl);
      return [{
        id: `piket-${p.id}`, urgency: diff === 0 ? 'pending' as const : 'upcoming' as const, icon: '🏪',
        title: `Piket Showroom${p.tamu_instansi ? ` · ${p.tamu_instansi}` : ''}`,
        subtitle: diff === 0 ? 'Anda piket hari ini' : diff === 1 ? 'Anda piket besok' : `Anda piket ${diff} hari lagi`,
        menuKey: 'picket-showroom', isToday: diff === 0, date: tgl,
      }];
    });
  } catch {
    return [];
  }
}
