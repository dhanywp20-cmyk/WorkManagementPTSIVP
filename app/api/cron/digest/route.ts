import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import { catatCron } from '@/lib/sistem/cron-catat';
import { KUNCI_BRIEFING, rapikanBriefing } from '@/lib/notifikasi/briefing-pagi';
import { CatatanBriefing } from './_briefing/catatan';
import { catatDailyReport, catatPiket, hariKerjaTerakhir, muatHariLibur } from './_briefing/daily-report';
import { tambahInsightMingguan } from './_briefing/insight-mingguan';
import { kirimBriefing } from './_briefing/kirim';
import { muatPengguna } from './_briefing/pengguna';
import { catatChecklist, catatJadwal } from './_briefing/tenggat';
import { catatMenungguPersetujuan, catatTahapTertahan, catatTiketAktif } from './_briefing/tiket';
import { hariDari, tanggalISO } from './_briefing/waktu';
import { kirimAlertKesehatan } from '@/lib/kesehatan/server';

export const dynamic = 'force-dynamic';
export const maxDuration = 60;

const HARI_KE_DEPAN = 3;

function berwenang(request: NextRequest): boolean {
  const secret = process.env.CRON_SECRET;
  if (!secret) return false;
  if (request.headers.get('authorization') === `Bearer ${secret}`) return true;
  if (request.headers.get('x-cron-secret') === secret) return true;
  return false;
}

async function jalankan() {
  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY ?? process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    { global: { fetch: (input, init) => fetch(input, { ...init, cache: 'no-store' }) } },
  );

  const { data: barisSaklar } = await supabase.from('app_settings').select('value').eq('key', KUNCI_BRIEFING).maybeSingle();
  const saklar = rapikanBriefing(barisSaklar?.value);
  if (!saklar.aktif) {
    await catatCron(supabase, 'digest', true, 'dimatikan di Admin Panel - tidak ada yang dikirim');
    const alert = await kirimAlertKesehatan(supabase);
    return { penerima: 0, terkirim: 0, gagal: 0, catatan: 'briefing dimatikan di Admin Panel', alertKesehatan: alert };
  }

  const hariIni = tanggalISO(0);
  const batas   = tanggalISO(HARI_KE_DEPAN);
  const catatan = new CatatanBriefing();

  await catatChecklist(supabase, catatan, hariIni, batas);
  await catatJadwal(supabase, catatan, hariIni, batas);
  await catatMenungguPersetujuan(supabase, catatan);

  const daftarUser = await muatPengguna(supabase);
  const setLibur = await muatHariLibur(supabase);
  const kemarin = hariKerjaTerakhir(setLibur);
  await catatDailyReport(supabase, catatan, daftarUser, kemarin, saklar.pengingatDailyReport);
  await catatPiket(supabase, catatan, hariIni, setLibur);
  await catatTiketAktif(supabase, catatan, hariIni);
  await catatTahapTertahan(supabase, catatan, daftarUser);
  if (hariDari(hariIni) === 1) {
    await tambahInsightMingguan(supabase, catatan, daftarUser, hariIni, setLibur, saklar.pengingatDailyReport);
  }

  const penerima = catatan.penerima().size;
  if (penerima === 0) {
    return { penerima: 0, terkirim: 0, gagal: 0, catatan: 'tidak ada tenggat dalam jangkauan' };
  }

  const hasil = await kirimBriefing(catatan, daftarUser, hariIni);
  const { terkirim, gagal, tanpaNomor, push, telegram } = hasil;
  await catatCron(supabase, 'digest', true, `${penerima} penerima · WA ${terkirim} · Telegram ${telegram} · gagal ${gagal} · push ${push}`);
  const alert = await kirimAlertKesehatan(supabase);
  return { penerima, terkirim, gagal, tanpaNomor, push, telegram, drAcuan: kemarin, alertKesehatan: alert };
}

export async function GET(request: NextRequest) {
  if (!berwenang(request)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  try {
    return NextResponse.json({ ok: true, ...(await jalankan()) });
  } catch (e) {
    return NextResponse.json(
      { ok: false, error: (e as { message?: string }).message ?? 'gagal' },
      { status: 500 },
    );
  }
}

export const POST = GET;
