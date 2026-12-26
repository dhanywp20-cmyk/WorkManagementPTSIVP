import type { SetelanTenggat, TiketTenggat } from '../tiket/tenggat';

interface Pemilik { sales_user_id?: string | null; sales_name?: string | null }

interface ReviewInternal {
  routing_status?: string | null;
  internal_sales_id?: string | null;
  internal_sales_id_2?: string | null;
  internal_approved_at?: string | null;
  internal_approved_at_2?: string | null;
}

export interface JadwalSales extends Pemilik, ReviewInternal {
  id: string;
  batch_id: string | null;
  project_name: string | null;
  category?: string | null;
  status: string | null;
  due_date: string | null;
  assign_name?: string | null;
  rejection_reason?: string | null;
  created_by?: string | null;
  created_at?: string | null;
  updated_at?: string | null;
}

export interface TiketSales extends TiketTenggat, Pemilik {
  project_name: string | null;
  issue_case?: string | null;
  assign_name?: string | null;
  rejection_reason?: string | null;
  created_by?: string | null;
  updated_at?: string | null;
  overdue_settings?: SetelanTenggat[] | SetelanTenggat | null;
}

export interface DesainSales extends Pemilik, ReviewInternal {
  id: string;
  project_name: string | null;
  status: string | null;
  assign_name?: string | null;
  due_date?: string | null;
  created_at?: string | null;
  rejection_reason?: string | null;
  requester_id?: string | null;
}

export interface ReviewSales {
  id: string;
  project_name: string | null;
  review_category: string | null;
  created_at: string | null;
  grade_product_knowledge: number | null;
  grade_product_knowledge_bast: number | null;
  grade_training_customer: number | null;
}

export interface ProyekSales { id: string; nama: string; status: string | null; target_date: string | null }

export type SumberSales = 'jadwal' | 'tiket' | 'desain' | 'review' | 'proyek';

export interface DataSales {
  jadwal: JadwalSales[];
  tiket: TiketSales[];
  desain: DesainSales[];
  review: ReviewSales[];
  proyek: ProyekSales[];
  gagal: SumberSales[];
}

export const NAMA_SUMBER: Record<SumberSales, string> = {
  jadwal: 'Jadwal', tiket: 'Tiket', desain: 'Request Design', review: 'Form Review', proyek: 'Project Progress',
};

export const DATA_SALES_KOSONG: DataSales = { jadwal: [], tiket: [], desain: [], review: [], proyek: [], gagal: [] };

export const belumDinilai = (r: ReviewSales) =>
  !r.grade_product_knowledge && !r.grade_product_knowledge_bast && !r.grade_training_customer;

export function menungguReviewSaya(r: ReviewInternal & { status: string | null }, idSaya: string): boolean {
  if (r.status !== 'pending' || r.routing_status !== 'internal_review') return false;
  if (r.internal_sales_id === idSaya && !r.internal_approved_at) return true;
  return r.internal_sales_id_2 === idSaya && !r.internal_approved_at_2;
}

export const setelanTenggat = (t: TiketSales): SetelanTenggat[] => [t.overdue_settings ?? []].flat();

export function gabungDataSales(lama: DataSales | null, baru: DataSales): DataSales {
  if (!lama || !baru.gagal.length) return baru;
  const tersedia = baru.gagal.filter(s => !lama.gagal.includes(s));
  return { ...baru, ...Object.fromEntries(tersedia.map(s => [s, lama[s]])), gagal: baru.gagal.filter(s => !tersedia.includes(s)) };
}
