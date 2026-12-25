import { supabase } from '@/lib/supabase/klien';
import type { NotificationItem } from '../../shared';
import { gabungUnik, type LingkupNotif } from './lingkup';

interface BarisJadwal {
  id: string;
  project_name: string;
  category: string | null;
  due_date: string | null;
  created_at: string | null;
}

const KOLOM_TIM = 'id, project_name, category, due_date, status, assigned_to, created_at';
const KOLOM_SALES = 'id, project_name, category, due_date, status, sales_name, created_at';

const keNotif = (r: BarisJadwal, penanda = '🗓️', akhiran = ''): NotificationItem => ({
  id: r.id, type: 'reminder', title: r.project_name,
  subtitle: `${penanda} ${penanda === '🗓️' ? '' : '· '}${r.category} · ${r.due_date}${akhiran}`,
  time: r.created_at, url: '/reminder-schedule', internalUrl: '/reminder-schedule', menuTitle: 'Request Schedule',
});

async function jadwalAdmin({ dalamLingkup }: LingkupNotif) {
  const { data } = await supabase.from('reminders')
    .select('id, project_name, category, due_date, status, assigned_to, assign_name, sales_name, sales_division, routing_status, created_at')
    .neq('status', 'done').neq('status', 'cancelled')
    .order('due_date', { ascending: true }).limit(30);
  return (data ?? []).filter(r => dalamLingkup(r.assign_name)).map(r =>
    r.routing_status === 'admin_review' && !r.assigned_to
      ? keNotif(r, '✅ Perlu approval Anda')
      : keNotif(r, '🗓️', r.sales_name ? ' · ' + r.sales_name : ''));
}

async function jadwalTim({ pengguna }: LingkupNotif) {
  const aktif = () => supabase.from('reminders').select(KOLOM_TIM).neq('status', 'done').neq('status', 'cancelled');
  const [ditugaskan, perluDitugaskan, perluDisetujui] = await Promise.all([
    aktif().eq('assigned_to', pengguna.username).order('due_date', { ascending: true }).limit(20),
    aktif().eq('assigned_supervisor_id', pengguna.id).eq('routing_status', 'supervisor_assign')
      .order('created_at', { ascending: false }).limit(20),
    pengguna.jabatan === 'Manager'
      ? aktif().eq('routing_status', 'admin_review').order('created_at', { ascending: false }).limit(20)
      : Promise.resolve({ data: [] }),
  ]);
  const menungguSetuju = (perluDisetujui.data ?? []).filter(r => !r.assigned_to);
  const idMenungguSetuju = new Set(menungguSetuju.map(r => r.id));
  const idPerluDitugaskan = new Set((perluDitugaskan.data ?? []).map(r => r.id));
  return gabungUnik(menungguSetuju, perluDitugaskan.data, ditugaskan.data).map(r => {
    if (idMenungguSetuju.has(r.id)) return keNotif(r, '✅ Perlu approval Anda');
    return keNotif(r, idPerluDitugaskan.has(r.id) ? '🎯 Perlu di-assign' : undefined);
  });
}

async function jadwalSales({ pengguna }: LingkupNotif) {
  const [milikSendiri, perluReview] = await Promise.all([
    supabase.from('reminders').select(KOLOM_SALES)
      .eq('sales_name', pengguna.full_name).neq('status', 'done').neq('status', 'cancelled')
      .order('due_date', { ascending: true }).limit(20),
    supabase.from('reminders').select(KOLOM_SALES)
      .eq('internal_sales_id', pengguna.id).eq('routing_status', 'internal_review')
      .order('created_at', { ascending: false }).limit(20),
  ]);
  const idPerluReview = new Set((perluReview.data ?? []).map(r => r.id));
  return gabungUnik(perluReview.data, milikSendiri.data)
    .map(r => keNotif(r, idPerluReview.has(r.id) ? '🔍 Perlu review Anda' : undefined));
}

export async function muatNotifJadwal(l: LingkupNotif): Promise<NotificationItem[]> {
  if (l.admin) return jadwalAdmin(l);
  if (l.peran === 'team') return jadwalTim(l);
  if (l.peran === 'guest' || l.peran === 'sales') return jadwalSales(l);
  return [];
}
