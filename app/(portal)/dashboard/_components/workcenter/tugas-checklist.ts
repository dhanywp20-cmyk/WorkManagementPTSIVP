import { keadaanJadwal, statDari } from '@/lib/checklist/inti';
import { supabase } from '@/lib/supabase/klien';
import { semuaBaris } from '@/lib/umum/semua-baris';
import { wajib, type ActionItem } from './tipe-agenda';

interface Daftar { id: string; judul: string; target_date: string | null; proyek_id: string }

export async function tugasChecklist(userId: string, hari: string, batasTarget: string): Promise<ActionItem[]> {
  const anggota = await wajib(supabase.from('checklist_anggota').select('daftar_id').eq('user_id', userId).limit(200));
  const ids = (anggota ?? []).map(a => a.daftar_id as string);
  if (!ids.length) return [];
  const [daftar, items] = await Promise.all([
    wajib(supabase.from('checklist_daftar').select('id, judul, target_date, proyek_id').in('id', ids)),
    semuaBaris<{ daftar_id: string; selesai: boolean; kendala: boolean }>((dari, sampai) =>
      supabase.from('checklist_item').select('daftar_id, selesai, kendala').in('daftar_id', ids).order('id').range(dari, sampai)),
  ]);
  const milik = (daftar ?? []) as Daftar[];
  const idProyek = Array.from(new Set(milik.map(d => d.proyek_id)));
  const proyek = idProyek.length ? await wajib(supabase.from('checklist_proyek').select('id, nama, status').in('id', idProyek)) : [];
  const petaProyek = new Map((proyek ?? []).map(p => [p.id as string, p]));

  return milik.filter(d => petaProyek.get(d.proyek_id)?.status !== 'done').flatMap((d): ActionItem[] => {
    const stat = statDari(items.filter(i => i.daftar_id === d.id));
    const tuntas = stat.total > 0 && stat.selesai === stat.total;
    if (!(stat.kendala > 0 || (d.target_date !== null && d.target_date <= batasTarget && !tuntas))) return [];
    const j = keadaanJadwal(d.target_date, tuntas, hari);
    const nama = petaProyek.get(d.proyek_id)?.nama;
    return [{
      id: `cl-${d.id}`, urgency: j.keadaan === 'terlambat' || stat.kendala > 0 ? 'urgent' : 'pending',
      icon: stat.kendala > 0 ? '⚠' : '📍', title: `${d.judul}${nama ? ` · ${nama}` : ''}`,
      subtitle: [stat.kendala > 0 ? `${stat.kendala} item berkendala` : null, j.keadaan !== 'aman' && j.keadaan !== 'tanpa' ? j.label : null,
        `${stat.selesai}/${stat.total} selesai`].filter(Boolean).join(' · '),
      menuKey: 'project-progress', isToday: j.label === 'Target hari ini', date: d.target_date,
    }];
  });
}
