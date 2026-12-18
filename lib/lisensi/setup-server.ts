import bcrypt from 'bcryptjs';
import type { getAdminClient } from '@/lib/supabase-admin';
import { KUNCI_MEREK } from '@/lib/merek/bawaan';
import { LABEL_ALASAN } from './inti';
import { KUNCI_SETELAN_LISENSI, lupakanLisensi, periksaKunci } from './server';

type Db = ReturnType<typeof getAdminClient>;
export const KUNCI_SETUP = 'setup_selesai';

export interface IsianSetup { kunci: string; perusahaan: string; nama: string; username: string; sandi: string }

const teks = (x: unknown, maks: number) => (typeof x === 'string' ? x.trim().slice(0, maks) : '');

export function periksaIsianSetup(x: unknown): { ok: true; isian: IsianSetup } | { ok: false; galat: string } {
  const a = (x && typeof x === 'object' ? x : {}) as Record<string, unknown>;
  const isian = {
    kunci: typeof a.kunci === 'string' ? a.kunci.replace(/\s+/g, '').slice(0, 4000) : '',
    perusahaan: teks(a.perusahaan, 80), nama: teks(a.nama, 80), username: teks(a.username, 40).toLowerCase(),
    sandi: typeof a.sandi === 'string' ? a.sandi : '',
  };
  if (!isian.kunci.startsWith('WM1.')) return { ok: false, galat: 'Tempel kunci lisensi lengkap (diawali WM1.).' };
  if (isian.perusahaan.length < 2) return { ok: false, galat: 'Isi nama perusahaan.' };
  if (isian.nama.length < 2) return { ok: false, galat: 'Isi nama lengkap admin.' };
  if (!/^[a-z0-9._@-]{3,40}$/.test(isian.username)) return { ok: false, galat: 'Username 3-40 karakter: huruf kecil, angka, titik, @, - atau _.' };
  if (isian.sandi.length < 10 || !/[a-zA-Z]/.test(isian.sandi) || !/\d/.test(isian.sandi)) {
    return { ok: false, galat: 'Password minimal 10 karakter, berisi huruf dan angka.' };
  }
  return { ok: true, isian };
}

export async function adaAdmin(db: Db): Promise<boolean> {
  const { count, error } = await db.from('users').select('id', { count: 'exact', head: true }).in('role', ['admin', 'superadmin']);
  if (error) throw new Error(error.message);
  return (count ?? 0) > 0;
}

export async function jalankanSetup(db: Db, isian: IsianSetup, host: string): Promise<{ ok: true } | { ok: false; galat: string; status: number }> {
  const cek = periksaKunci(isian.kunci, host);
  if (!cek.sah) return { ok: false, galat: `${cek.alasan ? LABEL_ALASAN[cek.alasan] : 'Kunci tidak sah'}.`, status: 400 };
  if (await adaAdmin(db)) return { ok: false, galat: 'Platform ini sudah dipasang. Masuk lewat halaman login.', status: 409 };

  const pada = new Date().toISOString();
  const { error: galatKunci } = await db.from('app_settings').insert({ key: KUNCI_SETUP, value: { pada, oleh: isian.username }, updated_at: pada });
  if (galatKunci) {
    return galatKunci.code === '23505'
      ? { ok: false, galat: 'Pemasangan sedang atau sudah dijalankan. Muat ulang halaman.', status: 409 }
      : { ok: false, galat: galatKunci.message, status: 500 };
  }
  const batalkan = async (userId?: string) => {
    if (userId) await db.from('users').delete().eq('id', userId);
    await db.from('app_settings').delete().eq('key', KUNCI_SETUP);
  };

  const { data: user, error: galatUser } = await db.from('users')
    .insert({ username: isian.username, full_name: isian.nama, role: 'admin', access_level: 'full', allowed_menus: null })
    .select('id').single();
  if (galatUser || !user) { await batalkan(); return { ok: false, galat: galatUser?.message ?? 'Gagal membuat admin.', status: 500 }; }

  const { error: galatSandi } = await db.from('user_credentials')
    .insert({ user_id: user.id, password_hash: await bcrypt.hash(isian.sandi, 12), algorithm: 'bcrypt' });
  if (galatSandi) { await batalkan(user.id); return { ok: false, galat: galatSandi.message, status: 500 }; }

  const { data: merekLama } = await db.from('app_settings').select('value').eq('key', KUNCI_MEREK).maybeSingle();
  const merek = { ...((merekLama?.value ?? {}) as Record<string, unknown>), namaPerusahaan: isian.perusahaan };
  const simpan = await db.from('app_settings').upsert([
    { key: KUNCI_SETELAN_LISENSI, value: { kunci: isian.kunci, dipasang_pada: pada, dipasang_oleh: isian.nama }, updated_at: pada },
    { key: KUNCI_MEREK, value: merek, updated_at: pada },
  ], { onConflict: 'key' });
  if (simpan.error) { await batalkan(user.id); return { ok: false, galat: simpan.error.message, status: 500 }; }
  lupakanLisensi();
  return { ok: true };
}
