import { NextRequest, NextResponse } from 'next/server';
import crypto from 'crypto';
import { getAdminClient } from '@/lib/supabase/admin';
import { issueDbToken } from '@/lib/auth/db-token';
import { akunTertunda } from '@/lib/auth/akun-tertunda';
import { SESSION_HOURS } from '@/lib/auth/masuk-server';
import { statusLisensi } from '@/lib/lisensi/server';

export const dynamic = 'force-dynamic';

function hashToken(token: string): string {
  return crypto.createHash('sha256').update(token).digest('hex');
}

const KOLOM_BELUM_ADA = '42703';

const tidakSah = () => NextResponse.json({ user: null }, { status: 401 });

function basisDataTerputus(bagian: string, galat: { code?: string }) {
  console.error(`[sesi] ${bagian} tidak dapat dibaca`, galat.code || 'tanpa kode');
  return NextResponse.json(
    { user: null, error: 'Server belum dapat dihubungi. Coba beberapa saat lagi.' },
    { status: 503, headers: { 'Retry-After': '5', 'Cache-Control': 'no-store' } },
  );
}

export async function GET(request: NextRequest) {
  const token = request.cookies.get('ivp_session')?.value;
  if (!token) return tidakSah();

  const supabase = getAdminClient();

  const tokenHash = hashToken(token);
  const { data: session, error: galatSesi } = await supabase
    .from('user_sessions')
    .select('user_id, expires_at')
    .eq('token_hash', tokenHash)
    .maybeSingle();

  if (galatSesi) return basisDataTerputus('sesi', galatSesi);
  if (!session) return tidakSah();

  if (new Date(session.expires_at) < new Date()) {
    await supabase.from('user_sessions').delete().eq('token_hash', tokenHash);
    return tidakSah();
  }

  let { data: user, error: galatProfil } = await supabase
    .from('users')
    .select('id, username, full_name, role, team_type, sales_division, jabatan, phone_number, allowed_menus, kpi_enabled, access_level, piket_akses')
    .eq('id', session.user_id)
    .maybeSingle();
  if (galatProfil?.code === KOLOM_BELUM_ADA) {
    ({ data: user, error: galatProfil } = await supabase
      .from('users')
      .select('id, username, full_name, role, team_type, sales_division, jabatan, phone_number, allowed_menus, kpi_enabled')
      .eq('id', session.user_id)
      .maybeSingle());
  }
  if (galatProfil) return basisDataTerputus('profil', galatProfil);

  if (!user || akunTertunda(user)) {
    if (user) await supabase.from('user_sessions').delete().eq('token_hash', tokenHash);
    return tidakSah();
  }

  const { data: pim, error: galatPimpinan } = await supabase.from('users').select('pimpinan').eq('id', user.id).maybeSingle();
  if (galatPimpinan && galatPimpinan.code !== KOLOM_BELUM_ADA) return basisDataTerputus('penanda pimpinan', galatPimpinan);
  const lisensi = await statusLisensi(request.nextUrl.host);
  const response = NextResponse.json({ user: { ...user, pimpinan: pim?.pimpinan === true }, db_token: lisensi.sah ? issueDbToken(user) : null });
  const durasi = SESSION_HOURS * 3600 * 1000;
  if (new Date(session.expires_at).getTime() - Date.now() < durasi - 24 * 3600 * 1000) {
    await supabase.from('user_sessions')
      .update({ expires_at: new Date(Date.now() + durasi).toISOString() })
      .eq('token_hash', tokenHash);
    response.cookies.set('ivp_session', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: SESSION_HOURS * 3600,
      path: '/',
    });
  }
  return response;
}
