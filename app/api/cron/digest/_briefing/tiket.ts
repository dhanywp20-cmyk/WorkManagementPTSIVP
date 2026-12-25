import type { SupabaseClient } from '@supabase/supabase-js';
import { satuPerJadwal } from '@/lib/jadwal/sebatch';
import { itemTahapTertahan, type BarisTahap } from '@/lib/tiket/eskalasi-tahap';
import type { CatatanBriefing, ItemBriefing } from './catatan';
import { adalahAdmin, type PenggunaBriefing } from './pengguna';

export async function catatMenungguPersetujuan(db: SupabaseClient, catatan: CatatanBriefing) {
  const batasApproval = new Date(Date.now() - 24 * 3600 * 1000).toISOString();
  const { data: menungguApproval } = await db
    .from('tickets')
    .select('project_name, issue_case, created_at')
    .eq('status', 'Waiting Approval')
    .lte('created_at', batasApproval);
  if (!menungguApproval?.length) return;

  const { data: approver } = await db
    .from('users')
    .select('full_name')
    .or('role.in.(admin,superadmin),access_level.eq.full')
    .not('full_name', 'is', null);
  const namaApprover = ((approver ?? []) as { full_name: string }[]).map(a => a.full_name);
  for (const t of menungguApproval as { project_name: string | null; issue_case: string | null; created_at: string }[]) {
    const tglBuat = t.created_at.slice(0, 10);
    const item: ItemBriefing = {
      label: `🔴 Menunggu approval: ${t.project_name ?? '-'} (${t.issue_case ?? '-'})`,
      tanggal: tglBuat,
      terlambat: true,
    };
    for (const nama of namaApprover) catatan.catat(nama, item);
  }
}

export async function catatTiketAktif(db: SupabaseClient, catatan: CatatanBriefing, hariIni: string) {
  const { data: tiketAktif } = await db
    .from('tickets')
    .select('project_name, status, assign_name')
    .not('status', 'in', '("Solved","Rejected")')
    .not('is_deleted', 'is', true)
    .not('assign_name', 'is', null);
  const tiketPer = new Map<string, { project: string; status: string }[]>();
  for (const t of (tiketAktif ?? []) as { project_name: string | null; status: string; assign_name: string }[]) {
    const arr = tiketPer.get(t.assign_name) ?? [];
    arr.push({ project: t.project_name ?? '-', status: t.status });
    tiketPer.set(t.assign_name, arr);
  }
  for (const [nama, ts] of tiketPer) {
    const overdue = ts.filter(t => t.status === 'Overdue').length;
    catatan.catat(nama, {
      label: `🎫 ${ts.length} tiket aktif${overdue ? ` (${overdue} overdue)` : ''}: ${ts.slice(0, 3).map(t => t.project).join(', ')}${ts.length > 3 ? ', ...' : ''}`,
      tanggal: hariIni,
      terlambat: overdue > 0,
      ringan: true,
    });
  }
}

export async function catatTahapTertahan(db: SupabaseClient, catatan: CatatanBriefing, daftarUser: PenggunaBriefing[]) {
  const TAHAP = '("internal_review","admin_review","supervisor_assign")';
  const kolomTahap = 'project_name, routing_status, status, internal_sales_id, internal_sales_id_2, assigned_supervisor_id, created_at';
  const [{ data: rTahap }, { data: pTahap }, { data: tTahap }] = await Promise.all([
    db.from('reminders').select(`${kolomTahap}, updated_at, id, batch_id`).filter('routing_status', 'in', TAHAP).not('is_deleted', 'is', true),
    db.from('project_requests').select(kolomTahap).filter('routing_status', 'in', TAHAP),
    db.from('tickets').select(`${kolomTahap}, updated_at`).filter('routing_status', 'in', '("internal_review","supervisor_assign")').not('is_deleted', 'is', true),
  ]);
  type RT = Omit<BarisTahap, 'sumber' | 'sejak'> & { created_at: string; updated_at?: string | null };
  const kebaris = (sumber: BarisTahap['sumber']) => (r: RT): BarisTahap => ({ ...r, sumber, sejak: r.updated_at ?? r.created_at });
  const tertahan = itemTahapTertahan([
    ...satuPerJadwal((rTahap ?? []) as (RT & { id: string; batch_id: string | null })[]).map(kebaris('Jadwal')),
    ...((pTahap ?? []) as RT[]).map(kebaris('Design')),
    ...((tTahap ?? []) as RT[]).map(kebaris('Ticket')),
  ], Date.now());
  if (!tertahan.length) return;

  const namaId = new Map(daftarUser.map(u => [u.id, u.full_name!]));
  const namaAdmin = daftarUser.filter(adalahAdmin).map(u => u.full_name!);
  for (const it of tertahan) {
    const nama = new Set(it.penerima.flatMap(id => (id === 'admin' ? namaAdmin : [namaId.get(id) ?? ''])).filter(Boolean));
    for (const n of nama) catatan.catat(n, { label: it.label, tanggal: it.tanggal, terlambat: it.terlambat, ringan: it.ringan });
  }
}
