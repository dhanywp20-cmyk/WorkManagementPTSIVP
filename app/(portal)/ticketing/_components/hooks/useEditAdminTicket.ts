'use client';

import type { TablesUpdate } from '@/types/database';
import { sendWANotif, User, TeamMember, Ticket, TICKET_ADMIN_FIELDS } from '../shared';
import { bandingkan, ringkasPerubahan, pesanWAPerubahan } from '@/lib/audit/perubahan';
import { supabase } from '@/lib/supabase/klien';
import { logAudit } from '@/lib/audit/catat';
import { createNotification } from '@/lib/notifikasi/dalam-aplikasi';
import { appLink } from '@/lib/sistem/app-url';
import { pesanGalat } from '@/lib/galat/pesan';
import { compressImage } from '@/lib/dokumen/kompres-gambar';

export interface EditAdminTicketKonteks {
  adminEditForm: Record<string, unknown>;
  adminEditTicket: Ticket | null;
  adminRerouteTo: string;
  currentUser: User | null;
  fetchData: (userOverride?: User | null, silent?: boolean) => Promise<void>;
  notify: (type: "success" | "error", msg: string) => void;
  setAdminEditForm: import("react").Dispatch<import("react").SetStateAction<Record<string, unknown>>>;
  setAdminEditSaving: import("react").Dispatch<import("react").SetStateAction<boolean>>;
  setAdminEditTicket: import("react").Dispatch<import("react").SetStateAction<Ticket | null>>;
  setAdminRerouteTo: import("react").Dispatch<import("react").SetStateAction<string>>;
  teamMembers: TeamMember[];
}

export function useEditAdminTicket(k: EditAdminTicketKonteks) {
  const { adminEditForm, adminEditTicket, adminRerouteTo, currentUser, fetchData, notify, setAdminEditForm, setAdminEditSaving, setAdminEditTicket, setAdminRerouteTo, teamMembers } = k;
  const bukaAdminEdit = (t: Ticket) => {
    const isi: Record<string, unknown> = {};
    for (const f of TICKET_ADMIN_FIELDS) isi[f.key] = (t as unknown as Record<string, unknown>)[f.key] ?? '';
    if (typeof isi.date === 'string') isi.date = isi.date.slice(0, 10);
    isi.sales_user_id = (t as unknown as { sales_user_id?: string | null }).sales_user_id ?? null;
    isi.photo = null;
    setAdminEditForm(isi);
    setAdminRerouteTo('');
    setAdminEditTicket(t);
  };

  const simpanAdminEdit = async () => {
    if (!adminEditTicket) return;
    const t = adminEditTicket;
    const lama = t as unknown as Record<string, unknown>;
    const perubahan = bandingkan(TICKET_ADMIN_FIELDS, lama, adminEditForm);
    const adaReroute = adminRerouteTo !== '';
    const fotoBaru = adminEditForm.photo instanceof File ? adminEditForm.photo : null;

    if (perubahan.length === 0 && !adaReroute && !fotoBaru) { notify('error', 'Tidak ada yang diubah.'); return; }

    setAdminEditSaving(true);
    try {
      const payload: Record<string, unknown> = {};
      for (const x of perubahan) payload[x.key] = adminEditForm[x.key] === '' ? null : adminEditForm[x.key];
      if (perubahan.some(x => x.key === 'sales_name')) payload.sales_user_id = (adminEditForm.sales_user_id as string | null) || null;
      if (fotoBaru) {
        if (!['image/jpeg', 'image/jpg', 'image/png', 'image/webp'].includes(fotoBaru.type)) throw new Error('Foto hanya boleh format JPG, PNG, atau WebP.');
        if (fotoBaru.size > 5 * 1024 * 1024) throw new Error('Ukuran foto maksimal 5MB.');
        const kecil = await compressImage(fotoBaru);
        const jalur = `photos/${Date.now()}.${kecil.name.split('.').pop()?.toLowerCase() ?? 'jpg'}`;
        const { error: galatUnggah } = await supabase.storage.from('ticket-photos').upload(jalur, kecil, { cacheControl: '31536000' });
        if (galatUnggah) throw new Error(`Gagal unggah foto: ${galatUnggah.message}`);
        payload.photo_url = supabase.storage.from('ticket-photos').getPublicUrl(jalur).data.publicUrl;
        payload.photo_name = fotoBaru.name;
      }

      let penerimaBaru = '';
      let labelTujuanLama = t.assign_name || '';
      if (adaReroute) {
        if (adminRerouteTo.startsWith('SUP::')) {
          const [, supId, supName] = adminRerouteTo.split('::');
          payload.routing_status = 'supervisor_assign';
          payload.assigned_supervisor_id = supId;
          payload.assign_name = '';
          payload.status = 'Waiting Approval';
          penerimaBaru = supName;
        } else {
          const nama = adminRerouteTo === 'SELF' ? (currentUser?.full_name ?? '') : adminRerouteTo;
          payload.routing_status = null;
          payload.assigned_supervisor_id = null;
          payload.assign_name = nama;
          payload.status = 'Pending';
          penerimaBaru = nama;
        }
        if (!labelTujuanLama && t.assigned_supervisor_id) {
          labelTujuanLama = teamMembers.find(m => m.id === t.assigned_supervisor_id)?.name ?? '';
        }
      }

      const { error, data } = await supabase.from('tickets').update(payload as TablesUpdate<'tickets'>).eq('id', t.id).select('id');
      if (error) throw error;
      if (!data || data.length === 0) throw new Error('Perubahan ditolak sistem (RLS). Hubungi admin.');

      const catatan = [
        adaReroute ? `Re-route: ${labelTujuanLama || '(belum ada)'} → ${penerimaBaru}` : '',
        perubahan.length ? ringkasPerubahan(perubahan) : '',
        fotoBaru ? 'Foto ticket diganti' : '',
      ].filter(Boolean).join(' | ');
      void logAudit({
        user_id: currentUser?.id ?? '', user_name: currentUser?.full_name ?? '',
        action: adaReroute ? 'assign' : 'update', module: 'ticket',
        target_id: t.id, target_name: String(adminEditForm.project_name ?? t.project_name),
        notes: catatan,
      });

      const targetNama = penerimaBaru || t.assign_name || '';
      if (adaReroute && targetNama && targetNama === currentUser?.full_name && currentUser?.id) {
        void createNotification({
          user_id: currentUser.id, type: 'ticket',
          title: '🔀 Anda alihkan ticket ini ke diri sendiri',
          body: `${adminEditForm.project_name ?? t.project_name}`,
          action_url: '/ticketing', ref_id: t.id, created_by: currentUser.full_name ?? 'Admin',
        });
      }
      if (targetNama && targetNama !== currentUser?.full_name) {
        try {
          const tm = teamMembers.find(m => m.name === targetNama);
          const { data: u } = tm?.username
            ? await supabase.from('users').select('id, phone_number, full_name').eq('username', tm.username).maybeSingle()
            : { data: null };
          if (u?.id) {
            void createNotification({
              user_id: u.id, type: 'ticket',
              title: adaReroute ? '🔀 Ticket dialihkan ke Anda' : '✏️ Detail ticket diperbarui',
              body: `${adminEditForm.project_name ?? t.project_name} - oleh ${currentUser?.full_name ?? 'Admin'}`,
              action_url: '/ticketing', ref_id: t.id, created_by: currentUser?.full_name ?? 'Admin',
            });
          }
          if (u?.phone_number) {
            await sendWANotif({ type: 'reminder_wa', event: 'ticket.updated', target: u.phone_number, message: pesanWAPerubahan({
              namaPenerima: u.full_name || targetNama,
              namaPengubah: currentUser?.full_name ?? 'Admin',
              judulItem: String(adminEditForm.project_name ?? t.project_name),
              jenisItem: 'Ticket',
              perubahan,
              reroute: adaReroute ? { dari: labelTujuanLama, ke: penerimaBaru } : null,
              tautan: appLink('/ticketing'),
            }) });
          }
        } catch {  }
      }

      setAdminEditTicket(null);
      await fetchData();
      notify('success', adaReroute ? `Dialihkan ke ${penerimaBaru}` : `${perubahan.length + (fotoBaru ? 1 : 0)} perubahan tersimpan`);
    } catch (err) {
      notify('error', 'Gagal menyimpan: ' + pesanGalat(err));
    } finally { setAdminEditSaving(false); }
  };
  return { bukaAdminEdit, simpanAdminEdit };
}
