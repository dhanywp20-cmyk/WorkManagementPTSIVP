import { supabase } from '@/lib/supabase/klien';
import { penerimaAdminBernomor } from '@/lib/notifikasi/penerima-admin';
import { appLink } from '@/lib/sistem/app-url';
import { sendWANotif } from '@/lib/wa/inti';
import { createNotification } from '@/lib/notifikasi/dalam-aplikasi';
import { ReviewForm, GuestUser } from './shared';

export interface KirimPemberitahuanReviewParam {
  editingReview: ReviewForm;
  currentUser: GuestUser | null;
}

export async function kirimPemberitahuanReview({ editingReview, currentUser }: KirimPemberitahuanReviewParam) {
  const penerima = new Map<string, { id: string; full_name: string; phone_number: string | null }>();
  if (editingReview.assigned_to) {
    const { data: penangan } = await supabase.from('users')
      .select('id, full_name, phone_number').eq('username', editingReview.assigned_to).maybeSingle();
    if (penangan) penerima.set(penangan.id, penangan);
  }
  for (const a of await penerimaAdminBernomor()) {
    penerima.set(a.id, { id: a.id, full_name: a.full_name, phone_number: a.phone_number });
  }

  const pesan = [
    '📝 *FORM REVIEW SUDAH DIISI*',
    '━━━━━━━━━━━━━━━━━━',
    `📌 *Project :* ${editingReview.project_name}`,
    `👤 *Diisi   :* ${currentUser?.full_name || editingReview.guest_username || '-'}`,
    `🙋 *Ditangani:* ${editingReview.assign_name || '-'}`,
    '━━━━━━━━━━━━━━━━━━',
    'Hasil penilaian sudah bisa dilihat di menu Form Review.',
    `🔗 ${appLink()}`,
  ].join('\n');

  for (const u of penerima.values()) {
    if (u.phone_number) void sendWANotif({ type: 'reminder_wa', target: u.phone_number, message: pesan });
    void createNotification({
      user_id: u.id, type: 'system',
      title: '📝 Form Review sudah diisi',
      body: `${editingReview.project_name} - ${editingReview.assign_name || ''}`.trim(),
      action_url: '/form-review', ref_id: editingReview.id,
      created_by: currentUser?.full_name ?? '',
    });
  }
}
