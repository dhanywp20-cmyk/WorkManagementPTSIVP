import { satuPerJadwal } from '@/lib/jadwal/sebatch';
import { menungguReviewSaya } from '@/lib/sales/data';
import { supabase } from '@/lib/supabase/klien';
import { tanggalLokal } from '@/lib/umum/tanggal-lokal';
import { selisihHari } from './susun-agenda';
import { wajib, type ActionItem } from './tipe-agenda';

const DIKERJAKAN = ['approved', 'in_progress'];
const MENU_DESAIN = 'request-design-project';
const KOLOM_DESAIN = 'id, project_name, status, due_date';
const bukaDesain = (id: string) => `/form-require-project?open=${id}`;

interface BarisRequest { id: string; project_name: string; status: string | null; due_date: string | null }

function itemDesain(r: BarisRequest, hari: string, batas: string): ActionItem | null {
  const due = tanggalDariWaktu(r.due_date);
  const baru = r.status === 'approved';
  const dasar = { id: `rd-${r.id}`, icon: '🏗️', title: r.project_name, menuKey: MENU_DESAIN, url: bukaDesain(r.id), date: due };
  if (!due || due > batas) {
    return baru ? { ...dasar, urgency: 'pending', subtitle: 'Request design baru di-assign · belum dimulai', isToday: false } : null;
  }
  const diff = selisihHari(hari, due);
  return {
    ...dasar, urgency: diff < 0 ? 'urgent' : diff === 0 || baru ? 'pending' : 'upcoming',
    subtitle: diff < 0 ? `Request design terlambat ${-diff} hari` : diff === 0 ? 'Tenggat request design hari ini' : `Tenggat request design ${diff} hari lagi`,
    isToday: diff === 0,
  };
}

const tanggalDariWaktu = (v: string | null | undefined) => {
  const d = v ? new Date(v) : null;
  return d && !Number.isNaN(d.getTime()) ? tanggalLokal(d) : null;
};

export async function tugasRequestDesain(user: { id: string; full_name: string }, hari: string, batas: string): Promise<ActionItem[]> {
  const milik = () => supabase.from('project_requests').select(KOLOM_DESAIN).not('is_deleted', 'is', true).in('status', DIKERJAKAN);
  const [lewatId, lewatNama] = await Promise.all([
    wajib(milik().eq('assign_user_id', user.id).limit(100)),
    wajib(milik().is('assign_user_id', null).eq('assign_name', user.full_name).limit(100)),
  ]);
  return ([...(lewatId ?? []), ...(lewatNama ?? [])] as BarisRequest[]).flatMap(r => itemDesain(r, hari, batas) ?? []);
}

export async function antreanAssignDesain(userId: string, admin: boolean): Promise<ActionItem[]> {
  const menunggu = () => supabase.from('project_requests').select('id', { count: 'exact', head: true }).eq('status', 'pending').not('is_deleted', 'is', true);
  const [semua, supervisor] = await Promise.all([
    admin ? menunggu() : null,
    menunggu().eq('routing_status', 'supervisor_assign').eq('assigned_supervisor_id', userId),
  ]);
  const galat = semua?.error ?? supervisor.error;
  if (galat) throw galat;
  const dialihkan = supervisor.count ?? 0;
  const antre = semua?.count ?? 0;
  if (!dialihkan && !antre) return [];
  return [{
    icon: '🏗️', menuKey: MENU_DESAIN, isToday: false, date: null,
    ...(dialihkan
      ? { id: 'rd-supervisor', urgency: 'urgent' as const, title: `${dialihkan} request design dialihkan ke Anda`, subtitle: 'Pilih handler Tim PTS' }
      : { id: 'rd-antrean', urgency: 'pending' as const, title: `${antre} request design menunggu assign`, subtitle: 'Setujui & pilih handler Tim PTS' }),
  }];
}

const KOLOM_REVIEW_INTERNAL = 'id, project_name, status, routing_status, internal_sales_id, internal_sales_id_2, internal_approved_at, internal_approved_at_2';

export async function tugasReviewInternal(userId: string): Promise<ActionItem[]> {
  const peninjau = `internal_sales_id.eq.${userId},internal_sales_id_2.eq.${userId}`;
  const [desain, jadwal] = await Promise.all([
    wajib(supabase.from('project_requests').select(KOLOM_REVIEW_INTERNAL).eq('routing_status', 'internal_review').eq('status', 'pending')
      .not('is_deleted', 'is', true).or(peninjau).limit(100)),
    wajib(supabase.from('reminders').select(`${KOLOM_REVIEW_INTERNAL}, batch_id` as const).eq('routing_status', 'internal_review').eq('status', 'pending')
      .not('is_deleted', 'is', true).or(peninjau).limit(100)),
  ]);
  const dasar = { urgency: 'urgent' as const, isToday: false, date: null };
  return [
    ...(desain ?? []).filter(r => menungguReviewSaya(r, userId)).map((r): ActionItem => ({
      ...dasar, id: `rd-review-${r.id}`, icon: '📝', title: r.project_name, subtitle: 'Request design menunggu review Anda', menuKey: MENU_DESAIN, url: bukaDesain(r.id),
    })),
    ...satuPerJadwal((jadwal ?? []).filter(r => menungguReviewSaya(r, userId))).map((r): ActionItem => ({
      ...dasar, id: `rem-review-${r.id}`, icon: '📝', title: r.project_name, subtitle: 'Request jadwal menunggu review Anda', menuKey: 'reminder-schedule', url: `/reminder-schedule?open=${r.id}`,
    })),
  ];
}

export async function tugasPiket(userId: string, hari: string, batas: string, libur: Promise<Set<string>>): Promise<ActionItem[]> {
  const [data, tanggalLibur] = await Promise.all([
    wajib(supabase.from('piket_schedules').select('id, day_date, tamu_instansi').gte('day_date', hari).lte('day_date', batas)
      .eq('pic->>user_id', userId).order('day_date', { ascending: true }).limit(6)),
    libur,
  ]);
  return (data ?? []).flatMap((p): ActionItem[] => {
    const tgl = p.day_date ? String(p.day_date).slice(0, 10) : '';
    if (!tgl || tanggalLibur.has(tgl)) return [];
    const diff = selisihHari(hari, tgl);
    return [{
      id: `piket-${p.id}`, urgency: diff === 0 ? 'pending' : 'upcoming', icon: '🏪',
      title: `Piket Showroom${p.tamu_instansi ? ` · ${p.tamu_instansi}` : ''}`,
      subtitle: diff === 0 ? 'Anda piket hari ini' : diff === 1 ? 'Anda piket besok' : `Anda piket ${diff} hari lagi`,
      menuKey: 'picket-showroom', isToday: diff === 0, date: tgl,
    }];
  });
}
