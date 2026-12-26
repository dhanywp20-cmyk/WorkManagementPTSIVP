import { DATA_SALES_KOSONG, type DataSales, type SumberSales } from '@/lib/sales/data';
import type { DataTimSales } from '@/lib/sales/tim';
import { ambilBawahan, type OrangBawahan } from '@/lib/pengguna/atasan';
import { kutipNilai } from '@/lib/pengguna/identitas';
import { supabase } from '@/lib/supabase/klien';
import { ingat, lupakan } from '@/lib/umum/cache-singkat';
import type { User } from '../shared';
import { hasMenu } from '../widgets/permissions';

const UMUR = 60_000;
const BATAS_BARIS = 1000;
const BATAS_TUNGGU_MS = 15_000;

const KOLOM_JADWAL = 'id, batch_id, project_name, category, status, due_date, assign_name, routing_status, rejection_reason, created_by, created_at, updated_at, sales_user_id, sales_name';
const KOLOM_TIKET = 'id, project_name, issue_case, status, created_at, updated_at, assign_name, rejection_reason, created_by, sales_user_id, sales_name, '
  + 'overdue_settings(ticket_id, due_date, due_hours, created_at), activity_logs(new_status, created_at)';
const KOLOM_DESAIN = 'id, project_name, status, routing_status, assign_name, due_date, created_at, rejection_reason, requester_id, sales_user_id, sales_name';
const KOLOM_REVIEW = 'id, project_name, review_category, created_at, grade_product_knowledge, grade_product_knowledge_bast, grade_training_customer';

type Syarat = [kolom: string, nilai: string | null | undefined];

export const klausaSama = (syarat: Syarat[]): string =>
  syarat.flatMap(([kolom, nilai]) => (nilai?.trim() ? [`${kolom}.eq.${kutipNilai(nilai)}`] : [])).join(',');

export const klausaPemilik = (o: { id: string; full_name?: string | null; username?: string | null }): string =>
  klausaSama([['sales_user_id', o.id], ['sales_name', o.full_name], ['created_by', o.username]]);

type Hasil = { data: unknown; error: { message: string } | null };

function denganBatas(janji: PromiseLike<Hasil>, ms: number): Promise<Hasil> {
  let jam: ReturnType<typeof setTimeout>;
  const habis = new Promise<never>((_, tolak) => { jam = setTimeout(() => tolak(new Error('Waktu tunggu habis')), ms); });
  return Promise.race([Promise.resolve(janji), habis]).finally(() => clearTimeout(jam));
}

export async function kumpulkanSumber<K extends SumberSales>(kueri: Partial<Record<K, PromiseLike<Hasil>>>, batasMs = BATAS_TUNGGU_MS): Promise<{ baris: Record<string, unknown[]>; gagal: K[] }> {
  const kunci = Object.keys(kueri) as K[];
  const hasil = await Promise.allSettled(kunci.map(k => denganBatas(kueri[k]!, batasMs)));
  const baris: Record<string, unknown[]> = {};
  const gagal: K[] = [];
  hasil.forEach((h, i) => {
    if (h.status === 'rejected' || h.value.error) gagal.push(kunci[i]);
    else baris[kunci[i]] = (h.value.data ?? []) as unknown[];
  });
  return { baris, gagal };
}

async function muatDataSales(user: User): Promise<DataSales> {
  const milik = klausaPemilik(user);
  const { baris, gagal } = await kumpulkanSumber<SumberSales>({
    ...(hasMenu(user, 'reminder-schedule') && {
      jadwal: supabase.from('reminders').select(KOLOM_JADWAL).or(milik).not('is_deleted', 'is', true).order('due_date', { ascending: false }).limit(BATAS_BARIS),
    }),
    ...(hasMenu(user, 'ticket-troubleshooting') && {
      tiket: supabase.from('tickets').select(KOLOM_TIKET).eq('activity_logs.new_status', 'Solved').or(milik).not('is_deleted', 'is', true)
        .order('created_at', { ascending: false }).limit(BATAS_BARIS),
    }),
    ...(hasMenu(user, 'request-design-project') && {
      desain: supabase.from('project_requests').select(KOLOM_DESAIN)
        .or(klausaSama([['requester_id', user.id], ['sales_name', user.full_name], ['ivp_assignee', user.full_name]]))
        .not('is_deleted', 'is', true).order('created_at', { ascending: false }).limit(BATAS_BARIS),
    }),
    ...(hasMenu(user, 'form-bast') && {
      review: supabase.from('form_reviews').select(KOLOM_REVIEW).or(klausaSama([['guest_username', user.username], ['sales_name', user.full_name]]))
        .order('created_at', { ascending: false }).limit(BATAS_BARIS),
    }),
    ...(hasMenu(user, 'project-progress') && user.full_name && {
      proyek: supabase.from('checklist_proyek').select('id, nama, status, target_date').eq('sales_name', user.full_name).limit(BATAS_BARIS),
    }),
  });
  return { ...DATA_SALES_KOSONG, ...baris, gagal } as DataSales;
}

const kunciData = (user: User) => `data-sales:${user.id}`;

export const lupakanDataSales = (user: User) => lupakan(kunciData(user));

export async function ambilDataSales(user: User): Promise<DataSales> {
  const data = await ingat(kunciData(user), () => muatDataSales(user), UMUR);
  if (data.gagal.length) lupakanDataSales(user);
  return data;
}

export interface HasilTimSales { tim: OrangBawahan[]; data: DataTimSales; gagal: SumberSales[] }

async function punyaBawahan(id: string): Promise<boolean> {
  const hasil = await Promise.all((['user_supervisor_mappings', 'division_supervisor_mappings'] as const)
    .map(tabel => supabase.from(tabel).select('supervisor_id').eq('supervisor_id', id).limit(1)));
  const galat = hasil.find(h => h.error)?.error;
  if (galat) throw new Error(galat.message);
  return hasil.some(h => (h.data ?? []).length > 0);
}

export async function ambilTimSales(user: User, sejak: string): Promise<HasilTimSales | null> {
  if (!await punyaBawahan(user.id)) return null;
  const tim = await ambilBawahan(supabase, user);
  if (!tim.length) return null;
  const milikTim = tim.map(klausaPemilik).join(',');
  const { baris, gagal } = await kumpulkanSumber<SumberSales>({
    ...(hasMenu(user, 'reminder-schedule') && {
      jadwal: supabase.from('reminders').select(KOLOM_JADWAL).or(milikTim).or(`status.eq.pending,due_date.gte.${sejak}`).not('is_deleted', 'is', true).limit(BATAS_BARIS),
    }),
    ...(hasMenu(user, 'ticket-troubleshooting') && {
      tiket: supabase.from('tickets').select(KOLOM_TIKET).eq('activity_logs.new_status', 'Solved').or(milikTim)
        .or(`status.not.in.("Solved","Cancelled","Rejected"),updated_at.gte.${sejak}`).not('is_deleted', 'is', true).limit(BATAS_BARIS),
    }),
    ...(hasMenu(user, 'request-design-project') && {
      desain: supabase.from('project_requests').select(KOLOM_DESAIN).or(tim.map(o => klausaSama([['requester_id', o.id], ['sales_name', o.full_name]])).join(','))
        .in('status', ['pending', 'approved', 'in_progress']).not('is_deleted', 'is', true).limit(BATAS_BARIS),
    }),
  });
  return { tim, data: { jadwal: [], tiket: [], desain: [], ...baris } as DataTimSales, gagal };
}
