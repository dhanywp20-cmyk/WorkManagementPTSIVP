import { supabase } from '@/lib/supabase/klien';
import { logAudit } from '@/lib/audit/catat';
import { createNotification, createNotificationForAdmins } from '@/lib/notifikasi/dalam-aplikasi';
import type { PenerimaAdmin } from '@/lib/notifikasi/penerima-admin';
import { appLink } from '@/lib/sistem/app-url';
import { fetchWACCTargets, sendWANotif, type RoomDetail, type User } from '../shared';
import type { InitialFormType } from '../form-baru/NewFormModal';
import type { RutePersetujuan, SalesInternal } from './rute-persetujuan';

export interface KabarRequest {
  idRequest: string;
  form: InitialFormType;
  pengguna: User;
  rute: RutePersetujuan;
  salesInternal: SalesInternal[];
}

const GARIS = '━━━━━━━━━━━━━━━━━━';

const kirimWA = (target: string, message: string, event: string) =>
  sendWANotif({ type: 'reminder_wa', target, message, event });

export async function catatRequestBaru({ idRequest, pengguna }: KabarRequest, isi: { project_name: string; sales_name: string; kebutuhan: string[] }) {
  const atasNama = (isi.sales_name ?? '').trim();
  logAudit({
    user_id: pengguna.id, user_name: pengguna.full_name,
    action: 'create', module: 'project',
    target_id: idRequest, target_name: isi.project_name,
    notes: atasNama && atasNama !== pengguna.full_name
      ? `Diinput ${pengguna.full_name} atas nama Sales ${atasNama}`
      : `Kebutuhan: ${isi.kebutuhan || '-'}`,
  }).catch(() => {});
  await supabase.from('project_messages').insert([{
    request_id: idRequest, sender_id: pengguna.id, sender_name: 'System', sender_role: 'system',
    message: `📋 Request baru dari ${pengguna.full_name} telah masuk dan menunggu approval dari Superadmin.`,
  }]);
}

export function kabariDalamAplikasi({ idRequest, form, pengguna, rute, salesInternal }: KabarRequest) {
  const notifRef = { type: 'project' as const, action_url: '/form-require-project', ref_id: idRequest, created_by: pengguna.full_name };
  if (rute.status === 'internal_review') {
    for (const h of salesInternal) {
      void createNotification({ ...notifRef, user_id: h.id, title: '📩 Request design perlu review Anda',
        body: `${pengguna.full_name} (${pengguna.sales_division || '-'}) - ${form.project_name.trim()}` });
    }
    return;
  }
  void createNotificationForAdmins({ ...notifRef, title: '🏗️ Request design baru menunggu approval',
    body: `${pengguna.full_name} - ${form.project_name.trim()}` });
}

export async function kabariReviewer({ form, pengguna, salesInternal }: KabarRequest, admin: PenerimaAdmin[]) {
  const pesanReviewer =
    `📩 *REQUEST DESIGN BARU - PERLU REVIEW ANDA*\n\n` +
    `Sales External *${pengguna.full_name}* (${pengguna.sales_division || '-'}) mengajukan request design:\n\n` +
    `📋 Project: ${form.project_name.trim()}\n` +
    `🛋️ Ruangan: ${form.room_name.trim() || '-'}\n\n` +
    `Silakan review & teruskan ke Admin:\n` +
    `🔗 ${appLink()}`;
  await Promise.allSettled(salesInternal.filter(h => h.phone_number)
    .map(h => kirimWA(h.phone_number as string, pesanReviewer, 'project.internal_review')));

  const pesanAdmin =
    `ℹ️ *ADA REQUEST DESIGN BARU (pengingat)*\n\n` +
    `Sales External *${pengguna.full_name}* mengajukan request untuk *${form.project_name.trim()}*.\n` +
    `Sedang menunggu review dari Sales Internal *${salesInternal[0]?.full_name ?? '-'}* sebelum bisa diproses Admin.`;
  await Promise.allSettled(admin.map(a => kirimWA(a.phone_number as string, pesanAdmin, 'project.approval_needed')));
}

export async function kabariAdmin({ form, pengguna }: KabarRequest, admin: PenerimaAdmin[]) {
  const pesan = [
    '🏗️ *Request Design Project - Request Baru*',
    GARIS,
    `📋 *Project  :* ${form.project_name.trim()}`,
    `🛋️ *Ruangan  :* ${form.room_name.trim() || '-'}`,
    `👤 *Requester:* ${pengguna.full_name}`,
    `🏢 *Sales    :* ${form.sales_name.trim() || '-'}`,
    GARIS,
    'Silakan buka dashboard untuk *Approve / Reject*.',
    `🔗 ${appLink()}`,
  ].join('\n');
  await Promise.allSettled(admin.map(a => kirimWA(a.phone_number as string, pesan, 'project.approval_needed')));
}

export async function kabariTembusanDivisi({ form, pengguna }: KabarRequest) {
  const divisi = pengguna.sales_division ?? '';
  if (!divisi || !pengguna.id) return;
  const tembusan = await fetchWACCTargets(pengguna.id, divisi);
  if (!tembusan.length) return;
  const pesan = [
    `🏗️ *[CC] Request Design Baru - Divisi ${divisi}*`,
    GARIS,
    `📋 *Project  :* ${form.project_name.trim()}`,
    `👤 *Sales    :* ${pengguna.full_name} (${divisi})`,
    GARIS,
    `📋 *CC ke   :* ${tembusan.map(t => t.name + (t.relation === 'ivp_handler' ? ' (IVP)' : '')).join(', ')}`,
    `🔗 ${appLink()}`,
  ].join('\n');
  await Promise.allSettled(tembusan.map(t => kirimWA(t.phone, pesan, 'project.brand_cc')));
}

type RuangBrand = Pick<RoomDetail, 'room_name' | 'brand_display' | 'brand_display_pic_id' | 'brand_display_2'
  | 'brand_display_2_pic_id' | 'brand_middleware' | 'brand_middleware_pic_id'>;

function rincianRuang(r: RuangBrand, idPic: string): string {
  const baris = [`🚪 *Ruangan:* ${r.room_name || '—'}`];
  if (r.brand_display_pic_id === idPic) baris.push(`  🖥️ Brand Display: ${r.brand_display} *(Anda PIC-nya)*`);
  if (r.brand_display_2_pic_id === idPic) baris.push(`  🖥️ Brand Display 2: ${r.brand_display_2} *(Anda PIC-nya)*`);
  if (r.brand_middleware_pic_id === idPic) baris.push(`  🔌 Brand Middleware: ${r.brand_middleware} *(Anda PIC-nya)*`);
  return baris.join('\n');
}

export async function kabariPICBrand({ form, pengguna }: KabarRequest, ruangan: RoomDetail[]) {
  const semuaRuang: RuangBrand[] = [{ ...form, room_name: form.room_name || 'Ruangan 1' }, ...ruangan];
  const idPic = (r: RuangBrand) => [r.brand_display_pic_id, r.brand_display_2_pic_id, r.brand_middleware_pic_id];
  const daftarPic = [...new Set(semuaRuang.flatMap(idPic).filter((id): id is string => !!id))];
  if (!daftarPic.length) return;

  const { data: pic } = await supabase.from('users').select('id, full_name, phone_number').in('id', daftarPic);
  for (const p of pic ?? []) {
    if (!p.phone_number) continue;
    const pesan = [
      '🏷️ *[Brand PIC] Request Design Project Baru*',
      GARIS,
      `📋 *Project :* ${form.project_name.trim()}`,
      `👤 *Sales   :* ${pengguna.full_name} (${pengguna.sales_division || '—'})`,
      '─────────────────',
      ...semuaRuang.filter(r => idPic(r).includes(p.id)).map(r => rincianRuang(r, p.id)),
      GARIS,
      `🔗 ${appLink('/request-design-project')}`,
    ].join('\n');
    await kirimWA(p.phone_number, pesan, 'project.brand_cc');
  }
}
