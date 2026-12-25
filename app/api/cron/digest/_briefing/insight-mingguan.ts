import type { SupabaseClient } from '@supabase/supabase-js';
import { satuPerJadwal } from '@/lib/jadwal/sebatch';
import type { CatatanBriefing } from './catatan';
import { adalahAdmin, adalahManager, anggotaPTS, type PenggunaBriefing } from './pengguna';
import { akhirPekan, tanggalISO } from './waktu';

export async function tambahInsightMingguan(
  db: SupabaseClient, catatan: CatatanBriefing, daftarUser: PenggunaBriefing[],
  hariIni: string, setLibur: Set<string>, sertakanDailyReport: boolean,
) {
  const tim = anggotaPTS(daftarUser);
  const sejak = tanggalISO(-7);
  const [{ data: tDibuat }, { data: tSelesai }, { data: rLewat }, { data: drMinggu }] = await Promise.all([
    db.from('tickets').select('id').gte('created_at', sejak).not('is_deleted', 'is', true),
    db.from('tickets').select('id').eq('status', 'Solved').gte('updated_at', sejak),
    db.from('reminders').select('id, batch_id, due_date').not('status', 'in', '("done","cancelled")').not('is_deleted', 'is', true),
    db.from('daily_reports').select('user_id, report_date').gte('report_date', sejak).lt('report_date', hariIni),
  ]);
  const hariKerja: string[] = [];
  for (let n = 7; n >= 1; n--) { const d = tanggalISO(-n); if (!akhirPekan(d) && !setLibur.has(d)) hariKerja.push(d); }
  const setHK = new Set(hariKerja);
  const isiPer = new Map<string, number>();
  for (const r of (drMinggu ?? []) as { user_id: string; report_date: string }[]) {
    if (setHK.has(r.report_date)) isiPer.set(r.user_id, (isiPer.get(r.user_id) ?? 0) + 1);
  }
  const target = tim.length * hariKerja.length;
  const terisi = tim.reduce((n, u) => n + Math.min(isiPer.get(u.id) ?? 0, hariKerja.length), 0);
  const palingKurang = tim
    .map(u => ({ nama: u.full_name!, kurang: hariKerja.length - Math.min(isiPer.get(u.id) ?? 0, hariKerja.length) }))
    .filter(x => x.kurang > 0).sort((a, b) => b.kurang - a.kurang).slice(0, 3);
  const insight =
    `*Insight mingguan (7 hari terakhir)*\n` +
    `• Tiket baru: ${(tDibuat ?? []).length} · Solved: ${(tSelesai ?? []).length}\n` +
    `• Jadwal lewat tenggat & belum selesai: ${satuPerJadwal((rLewat ?? []) as { id: string; batch_id: string | null; due_date: string }[]).filter(r => (r.tanggal_akhir ?? r.due_date) < hariIni).length}\n` +
    (sertakanDailyReport
      ? `• Pengisian Daily Report: ${target ? Math.round((terisi / target) * 100) : 0}% (${terisi}/${target})` +
        (palingKurang.length ? `\n• Paling banyak belum isi: ${palingKurang.map(p => `${p.nama} (${p.kurang} hari)`).join(', ')}` : '')
      : '').replace(/\n$/, '');
  for (const u of daftarUser.filter(u => adalahAdmin(u) || adalahManager(u))) catatan.tambahBlok(u.full_name!, insight);
}
