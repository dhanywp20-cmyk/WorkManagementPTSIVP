import type { SupabaseClient } from '@supabase/supabase-js';
import type { CatatanBriefing } from './catatan';
import { anggotaPTS, type PenggunaBriefing } from './pengguna';
import { akhirPekan, tanggalISO } from './waktu';

export async function muatHariLibur(db: SupabaseClient): Promise<Set<string>> {
  const { data: libur } = await db.from('picket_holidays').select('date').gte('date', tanggalISO(-10));
  return new Set(((libur ?? []) as { date: string }[]).map(l => l.date));
}

export function hariKerjaTerakhir(setLibur: Set<string>): string {
  let kemarin = tanggalISO(-1);
  for (let n = 1; n <= 5 && (akhirPekan(kemarin) || setLibur.has(kemarin)); n++) kemarin = tanggalISO(-1 - n);
  return kemarin;
}

export async function catatDailyReport(
  db: SupabaseClient, catatan: CatatanBriefing, daftarUser: PenggunaBriefing[], kemarin: string, aktif: boolean,
) {
  const { data: drKemarin } = await db.from('daily_reports').select('user_id').eq('report_date', kemarin);
  const sudahDR = new Set(((drKemarin ?? []) as { user_id: string }[]).map(r => r.user_id));
  const belumDR = aktif ? anggotaPTS(daftarUser).filter(u => !sudahDR.has(u.id)) : [];
  const labelKemarin = new Date(kemarin + 'T00:00:00').toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'short' });
  for (const u of belumDR) {
    catatan.catat(u.full_name, { label: `📝 Daily Report ${labelKemarin} belum diisi`, tanggal: kemarin, terlambat: true, ringan: true });
  }

  for (const atasan of daftarUser) {
    const bawahanBelum = belumDR.filter(b => b.atasan_id === atasan.id);
    if (bawahanBelum.length) {
      catatan.tambahBlok(atasan.full_name!, `*Tim Anda:* ${bawahanBelum.length} anggota belum mengisi Daily Report ${labelKemarin}: ${bawahanBelum.map(b => b.full_name).join(', ')}.`);
    }
  }
}

export async function catatPiket(db: SupabaseClient, catatan: CatatanBriefing, hariIni: string, setLibur: Set<string>) {
  if (setLibur.has(hariIni)) return;
  const { data: piketHariIni } = await db.from('piket_schedules').select('pic, tamu_instansi').eq('day_date', hariIni);
  for (const p of (piketHariIni ?? []) as { pic: { name?: string } | null; tamu_instansi: string | null }[]) {
    catatan.catat(p.pic?.name, { label: `🏪 Piket Showroom${p.tamu_instansi ? ` · tamu ${p.tamu_instansi}` : ''}`, tanggal: hariIni, terlambat: false, ringan: true });
  }
}
