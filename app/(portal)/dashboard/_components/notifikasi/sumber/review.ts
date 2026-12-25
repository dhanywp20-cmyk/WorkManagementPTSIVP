import { supabase } from '@/lib/supabase/klien';
import type { NotificationItem } from '../../shared';
import type { LingkupNotif } from './lingkup';

interface BarisReview {
  id: string;
  project_name: string | null;
  reminder_category: string | null;
  sales_name: string | null;
  created_at: string | null;
  grade_product_knowledge: string | null;
  grade_product_knowledge_bast: string | null;
  grade_training_customer: string | null;
}

const KOLOM = 'id, project_name, reminder_category, sales_name, assign_name, created_at, '
  + 'grade_product_knowledge, grade_product_knowledge_bast, grade_training_customer';

const belumDinilai = (r: BarisReview) =>
  !r.grade_product_knowledge && !r.grade_product_knowledge_bast && !r.grade_training_customer;

const keNotif = (r: BarisReview): NotificationItem => ({
  id: r.id, type: 'require', title: r.project_name ?? '-', subtitle: `⭐ ${r.reminder_category} · ${r.sales_name}`,
  time: r.created_at, url: '/form-review', internalUrl: '/form-review', menuTitle: 'Form Review Demo & BAST',
});

export async function muatNotifReview(l: LingkupNotif, bolehBuka: boolean): Promise<NotificationItem[]> {
  const sales = l.peran === 'guest' || l.peran === 'sales';
  if (!l.admin && !sales && !(l.peran === 'team' && bolehBuka)) return [];

  const kueri = supabase.from('form_reviews').select(KOLOM);
  const tersaring = l.admin ? kueri
    : sales ? kueri.eq('sales_name', l.pengguna.full_name) : kueri.in('assign_name', l.namaPenanggung);
  const { data } = await tersaring.order('created_at', { ascending: false }).limit(l.admin ? 50 : 30)
    .returns<(BarisReview & { assign_name: string | null })[]>();
  return (data ?? []).filter(r => belumDinilai(r) && (!l.admin || l.dalamLingkup(r.assign_name))).map(keNotif);
}
