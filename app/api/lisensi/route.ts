import { NextRequest, NextResponse } from 'next/server';
import { pastikanAdmin } from '@/lib/auth/penjaga-admin';
import { getAdminClient } from '@/lib/supabase/admin';
import { ubahSetelanBersama } from '@/lib/pengaturan/setelan-bersama-server';
import { LABEL_ALASAN } from '@/lib/lisensi/inti';
import { WAJIB_LISENSI } from '@/lib/lisensi/mode';
import { KUNCI_SETELAN_LISENSI, kunciDariEnv, lupakanLisensi, periksaKunci, statusLisensi } from '@/lib/lisensi/server';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
const KEPALA = { 'Cache-Control': 'no-store' };

export async function GET(req: NextRequest) {
  const jaga = await pastikanAdmin(req);
  if (!jaga.ok) return NextResponse.json({ error: jaga.alasan }, { status: jaga.status, headers: KEPALA });
  const s = await statusLisensi(req.nextUrl.host);
  return NextResponse.json({ ...s, sumber: kunciDariEnv() ? 'env' : 'platform', host: req.nextUrl.hostname }, { headers: KEPALA });
}

export async function PUT(req: NextRequest) {
  const jaga = await pastikanAdmin(req);
  if (!jaga.ok) return NextResponse.json({ error: jaga.alasan }, { status: jaga.status, headers: KEPALA });
  if (!WAJIB_LISENSI) return NextResponse.json({ error: 'Server pemilik tidak memakai lisensi.' }, { status: 400, headers: KEPALA });
  if (kunciDariEnv()) {
    return NextResponse.json({ error: 'Kunci sedang diatur lewat environment LISENSI_KUNCI. Kosongkan variabel itu agar kunci bisa dipasang dari sini.' },
      { status: 409, headers: KEPALA });
  }
  const body = await req.json().catch(() => null) as { kunci?: unknown } | null;
  const kunci = typeof body?.kunci === 'string' ? body.kunci.replace(/\s+/g, '') : '';
  if (!kunci || kunci.length > 4000) return NextResponse.json({ error: 'Tempel kunci lisensi lengkap (diawali WM1.).' }, { status: 400, headers: KEPALA });
  const cek = periksaKunci(kunci, req.nextUrl.host);
  if (!cek.sah) {
    return NextResponse.json({ error: `${cek.alasan ? LABEL_ALASAN[cek.alasan] : 'Kunci tidak sah'}.` }, { status: 400, headers: KEPALA });
  }
  const simpan = await ubahSetelanBersama(getAdminClient(), KUNCI_SETELAN_LISENSI, () => ({
    tulis: { kunci, dipasang_pada: new Date().toISOString(), dipasang_oleh: jaga.user.full_name || jaga.user.username }, hasil: null,
  }));
  if (!simpan.ok) return NextResponse.json({ error: simpan.alasan }, { status: simpan.status, headers: KEPALA });
  lupakanLisensi();
  return NextResponse.json({ ok: true, status: await statusLisensi(req.nextUrl.host) }, { headers: KEPALA });
}
