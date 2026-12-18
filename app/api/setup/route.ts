import { NextRequest, NextResponse } from 'next/server';
import { getAdminClient } from '@/lib/supabase-admin';
import { WAJIB_LISENSI } from '@/lib/lisensi/mode';
import { adaAdmin, jalankanSetup, periksaIsianSetup } from '@/lib/lisensi/setup-server';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
const KEPALA = { 'Cache-Control': 'no-store' };
const tidakAda = () => NextResponse.json({ error: 'Tidak ditemukan.' }, { status: 404, headers: KEPALA });

export async function GET(req: NextRequest) {
  if (!WAJIB_LISENSI) return tidakAda();
  try {
    return NextResponse.json({ perlu: !(await adaAdmin(getAdminClient())), host: req.nextUrl.hostname }, { headers: KEPALA });
  } catch {
    return NextResponse.json({ error: 'Basis data belum bisa dihubungi. Periksa NEXT_PUBLIC_SUPABASE_URL dan SUPABASE_SERVICE_ROLE_KEY, lalu pastikan file INSTAL-DATABASE-LENGKAP.sql sudah dijalankan.' },
      { status: 503, headers: KEPALA });
  }
}

export async function POST(req: NextRequest) {
  if (!WAJIB_LISENSI) return tidakAda();
  const cek = periksaIsianSetup(await req.json().catch(() => null));
  if (!cek.ok) return NextResponse.json({ error: cek.galat }, { status: 400, headers: KEPALA });
  try {
    const hasil = await jalankanSetup(getAdminClient(), cek.isian, req.nextUrl.host);
    if (!hasil.ok) return NextResponse.json({ error: hasil.galat }, { status: hasil.status, headers: KEPALA });
    return NextResponse.json({ ok: true }, { headers: KEPALA });
  } catch {
    return NextResponse.json({ error: 'Pemasangan gagal. Periksa koneksi basis data lalu coba lagi.' }, { status: 503, headers: KEPALA });
  }
}
