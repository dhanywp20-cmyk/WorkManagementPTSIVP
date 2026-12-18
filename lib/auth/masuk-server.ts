import { NextRequest, NextResponse } from 'next/server';
import crypto from 'crypto';
import type { SupabaseClient } from '@supabase/supabase-js';
import { issueDbToken } from '@/lib/auth/db-token';
import { akunTertunda, PESAN_TERTUNDA } from '@/lib/auth/akun-tertunda';
import { statusLisensi } from '@/lib/lisensi/server';

export const SESSION_HOURS = 30 * 24;
export const BATAS_GAGAL_USER = 5;
export const BATAS_GAGAL_IP = 30;
const JENDELA_GAGAL_MS = 15 * 60 * 1000;

export function hashToken(token: string): string {
  return crypto.createHash('sha256').update(token).digest('hex');
}

export function getClientIp(req: NextRequest): string {
  return (
    req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
    req.headers.get('x-real-ip') ||
    'unknown'
  );
}

export async function sedangTerkunci(supabase: SupabaseClient, username: string, ip: string): Promise<boolean> {
  const windowStart = new Date(Date.now() - JENDELA_GAGAL_MS).toISOString();
  const [byUser, byIp] = await Promise.all([
    supabase.from('login_attempts').select('*', { count: 'exact', head: true })
      .eq('success', false).eq('username', username).gte('attempted_at', windowStart),
    (ip && ip !== 'unknown')
      ? supabase.from('login_attempts').select('*', { count: 'exact', head: true })
          .eq('success', false).eq('ip_address', ip).gte('attempted_at', windowStart)
      : Promise.resolve({ count: 0 } as { count: number | null }),
  ]);
  return (byUser.count ?? 0) >= BATAS_GAGAL_USER || (byIp.count ?? 0) >= BATAS_GAGAL_IP;
}

export async function daftarKunciUser(supabase: SupabaseClient): Promise<Record<string, string>> {
  const windowStart = new Date(Date.now() - JENDELA_GAGAL_MS).toISOString();
  const { data } = await supabase.from('login_attempts').select('username, attempted_at')
    .eq('success', false).gte('attempted_at', windowStart).order('attempted_at', { ascending: true });
  const per = new Map<string, string[]>();
  for (const r of (data ?? []) as { username: string | null; attempted_at: string }[]) {
    const k = (r.username ?? '').trim().toLowerCase();
    if (k) per.set(k, [...(per.get(k) ?? []), r.attempted_at]);
  }
  const hasil: Record<string, string> = {};
  for (const [k, w] of per) {
    if (w.length >= BATAS_GAGAL_USER) {
      hasil[k] = new Date(new Date(w[w.length - BATAS_GAGAL_USER]).getTime() + JENDELA_GAGAL_MS).toISOString();
    }
  }
  return hasil;
}

export async function bukaKunciUser(supabase: SupabaseClient, username: string): Promise<string | null> {
  const target = username.trim().toLowerCase();
  if (!target) return 'Username wajib.';
  const pola = target.replace(/[\\%_]/g, c => '\\' + c);
  const { error: eHapus } = await supabase.from('login_attempts').delete().eq('success', false).ilike('username', pola);
  return eHapus ? eHapus.message : null;
}

export const PESAN_TERKUNCI = 'Terlalu banyak percobaan login gagal. Coba lagi dalam 15 menit.';

export async function catatPercobaan(supabase: SupabaseClient, username: string, ip: string, success: boolean) {
  await supabase.from('login_attempts').insert({ username, ip_address: ip, success });
}

export interface UserMasuk {
  id: string; username: string; full_name: string; role: string; team_type?: string | null;
  [k: string]: unknown;
}

const KOLOM_USER = 'id, username, full_name, role, team_type, sales_division, jabatan, phone_number, allowed_menus, kpi_enabled';

export async function muatUserMasuk(supabase: SupabaseClient, kunci: { username: string } | { id: string }): Promise<UserMasuk | null> {
  const [kol, nilai] = 'username' in kunci ? ['username', kunci.username] : ['id', kunci.id];
  let { data, error } = await supabase.from('users')
    .select(`${KOLOM_USER}, access_level, piket_akses`).eq(kol, nilai).single();
  if (error) ({ data, error } = await supabase.from('users').select(KOLOM_USER).eq(kol, nilai).single());
  return error || !data ? null : (data as unknown as UserMasuk);
}

export async function selesaikanMasuk(supabase: SupabaseClient, user: UserMasuk, request: NextRequest, ip: string, tambahan?: Record<string, unknown>) {
  if (akunTertunda(user)) return NextResponse.json({ error: PESAN_TERTUNDA }, { status: 403 });

  await catatPercobaan(supabase, user.username, ip, true);

  supabase.from('user_sessions').delete().lt('expires_at', new Date().toISOString()).then(() => {});
  supabase.from('password_reset_otps').delete().lt('created_at', new Date(Date.now() - 864e5).toISOString()).then(() => {});
  supabase.from('login_attempts').delete().lt('attempted_at', new Date(Date.now() - 90 * 864e5).toISOString()).then(() => {});

  const sessionToken = crypto.randomUUID() + '-' + crypto.randomUUID();
  const { error: galatSesi } = await supabase.from('user_sessions').insert({
    user_id: user.id,
    token_hash: hashToken(sessionToken),
    ip_address: ip,
    user_agent: request.headers.get('user-agent') ?? '',
    expires_at: new Date(Date.now() + SESSION_HOURS * 3600 * 1000).toISOString(),
  });
  if (galatSesi) {
    console.error('[login] gagal membuat sesi:', galatSesi.message);
    return NextResponse.json({ error: 'Sesi login gagal dibuat. Coba lagi sebentar lagi.' }, { status: 503 });
  }

  const { data: pim } = await supabase.from('users').select('pimpinan').eq('id', user.id).maybeSingle();
  const userKeluar = { ...user, pimpinan: pim?.pimpinan === true };
  const lisensi = await statusLisensi(request.nextUrl.host);
  const response = NextResponse.json({
    user: userKeluar,
    db_token: lisensi.sah ? issueDbToken(user as Parameters<typeof issueDbToken>[0]) : null,
    ...tambahan,
  });
  response.cookies.set('ivp_session', sessionToken, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: SESSION_HOURS * 3600,
    path: '/',
  });
  return response;
}
