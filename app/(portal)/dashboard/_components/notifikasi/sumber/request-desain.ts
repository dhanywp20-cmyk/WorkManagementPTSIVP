import { supabase } from '@/lib/supabase/klien';
import { ambilBawahan } from '@/lib/pengguna/atasan';
import { saringBrandDivisi } from '@/lib/request-desain/brand-lingkup';
import type { NotificationItem } from '../../shared';
import { gabungUnik, type LingkupNotif } from './lingkup';

interface BarisRequest {
  id: string;
  project_name: string | null;
  status: string | null;
  sales_name: string | null;
  created_at: string | null;
}

const STATUS_SELESAI = ['completed', 'rejected', 'cancelled'];
const LABEL_STATUS: Record<string, string> = { pending: '⏳ Pending', approved: '✅ Approved', in_progress: '🔄 In Progress' };
const DIVISI_BRAND = ['MLDS', 'UMP', 'OSS'];
const KOLOM_SALES = 'id, project_name, status, sales_name, created_at, sales_division, requester_id, ivp_assignee';

const belumSelesai = <Q extends { neq(kolom: 'status', nilai: string): Q }>(q: Q): Q =>
  STATUS_SELESAI.reduce((hasil, s) => hasil.neq('status', s), q);

const keNotif = (r: BarisRequest, keterangan?: string): NotificationItem => ({
  id: r.id, type: 'require', title: r.project_name ?? '',
  subtitle: `${keterangan ?? LABEL_STATUS[r.status ?? ''] ?? ('🏗️ ' + r.status)} · ${r.sales_name}`,
  time: r.created_at, url: '/form-require-project', internalUrl: '/form-require-project', menuTitle: 'Request Design Project',
});

async function requestAdmin({ dalamLingkup }: LingkupNotif) {
  const { data } = await belumSelesai(
    supabase.from('project_requests').select('id, project_name, status, sales_name, assign_name, created_at'),
  ).order('created_at', { ascending: false }).limit(50);
  return (data ?? []).filter(r => dalamLingkup(r.assign_name)).map(r => keNotif(r));
}

async function requestPerluDitugaskan(idSupervisor: string): Promise<BarisRequest[]> {
  try {
    const { data } = await belumSelesai(supabase.from('project_requests')
      .select('id, project_name, status, sales_name, assign_name, created_at, routing_status, assigned_supervisor_id')
      .eq('assigned_supervisor_id', idSupervisor).eq('routing_status', 'supervisor_assign'))
      .order('created_at', { ascending: false }).limit(30);
    return data ?? [];
  } catch { return []; }
}

async function requestTim({ pengguna, namaPenanggung }: LingkupNotif) {
  const { data: ditangani } = await belumSelesai(
    supabase.from('project_requests')
      .select('id, project_name, status, sales_name, assign_name, created_at')
      .in('assign_name', namaPenanggung),
  ).order('created_at', { ascending: false }).limit(30);
  const perluDitugaskan = await requestPerluDitugaskan(pengguna.id);
  const idPerluDitugaskan = new Set(perluDitugaskan.map(r => r.id));
  return gabungUnik<BarisRequest>(perluDitugaskan, ditangani)
    .map(r => keNotif(r, idPerluDitugaskan.has(r.id) ? '🎯 Perlu di-assign ke tim' : undefined));
}

async function requestMilikSales({ pengguna }: LingkupNotif): Promise<BarisRequest[]> {
  const cari = (kolom: 'requester_id' | 'ivp_assignee' | 'sales_name', nilai: string) =>
    belumSelesai(supabase.from('project_requests').select(KOLOM_SALES).eq(kolom, nilai))
      .order('created_at', { ascending: false }).limit(50);
  const [diajukan, ditugaskan, atasNama] = await Promise.all([
    cari('requester_id', pengguna.id),
    cari('ivp_assignee', pengguna.full_name),
    pengguna.full_name ? cari('sales_name', pengguna.full_name) : Promise.resolve({ data: [] }),
  ]);
  return gabungUnik<BarisRequest>(diajukan.data, ditugaskan.data, atasNama.data);
}

async function requestDivisiDitangani({ pengguna }: LingkupNotif): Promise<BarisRequest[]> {
  const { data: peta } = await supabase.from('division_ivp_mappings').select('sales_division').eq('ivp_id', pengguna.id);
  const divisi = (peta ?? []).map(m => m.sales_division as string);
  if (!divisi.length) return [];
  const { data } = await belumSelesai(
    supabase.from('project_requests')
      .select(`${KOLOM_SALES}, brand, internal_sales_id, internal_sales_id_2` as const)
      .in('sales_division', divisi),
  ).order('created_at', { ascending: false }).limit(50);
  return saringBrandDivisi(supabase, pengguna, data ?? [], divisi);
}

async function requestPICBrand({ pengguna }: LingkupNotif): Promise<BarisRequest[]> {
  const { data } = await belumSelesai(
    supabase.from('project_requests').select(`${KOLOM_SALES}, rooms` as const),
  ).order('created_at', { ascending: false }).limit(100);
  return (data ?? []).filter(r => Array.isArray(r.rooms)
    && (r.rooms as { brand_display_pic_id?: string; brand_middleware_pic_id?: string }[]).some(ruang =>
      ruang.brand_display_pic_id === pengguna.id || ruang.brand_middleware_pic_id === pengguna.id));
}

async function requestBawahan({ pengguna }: LingkupNotif): Promise<BarisRequest[]> {
  const bawahan = await ambilBawahan(supabase, pengguna);
  if (!bawahan.length) return [];
  const cari = (kolom: 'sales_name' | 'requester_id', nilai: string[]) =>
    belumSelesai(supabase.from('project_requests').select(KOLOM_SALES).in(kolom, nilai))
      .order('created_at', { ascending: false }).limit(50);
  const nama = bawahan.map(u => u.full_name).filter((n): n is string => !!n);
  const atasNama = nama.length ? (await cari('sales_name', nama)).data : [];
  const diajukan = (await cari('requester_id', bawahan.map(u => u.id))).data;
  return gabungUnik<BarisRequest>(atasNama, diajukan);
}

async function requestSales(l: LingkupNotif) {
  const divisi = l.pengguna.sales_division || '';
  const milikSendiri = await requestMilikSales(l);
  const lewatPeran = divisi === 'IVP' || divisi === 'MVI' ? await requestDivisiDitangani(l)
    : DIVISI_BRAND.includes(divisi) ? await requestPICBrand(l) : [];
  return gabungUnik(milikSendiri, lewatPeran, await requestBawahan(l)).map(r => keNotif(r));
}

export async function muatNotifRequestDesain(l: LingkupNotif, bolehBuka: boolean): Promise<NotificationItem[]> {
  if (l.admin) return requestAdmin(l);
  if (l.peran === 'team' && bolehBuka) return requestTim(l);
  if (l.peran === 'guest' || l.peran === 'sales') return requestSales(l);
  return [];
}
