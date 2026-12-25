import type { Json } from '@/types/database';
import type { getAdminClient } from '@/lib/supabase/admin';

type Db = ReturnType<typeof getAdminClient>;
type Langkah<T> = { tulis: unknown; hasil: T } | { batal: string; status?: number };
export type HasilSetelan<T> = { ok: true; hasil: T; pada: string } | { ok: false; alasan: string; status: number };

const MAKS_COBA = 5;

export async function ubahSetelanBersama<T>(db: Db, kunci: string, langkah: (nilai: unknown) => Langkah<T>): Promise<HasilSetelan<T>> {
  for (let coba = 0; coba < MAKS_COBA; coba++) {
    const { data: lama, error } = await db.from('app_settings').select('value, updated_at').eq('key', kunci).maybeSingle();
    if (error) return { ok: false, alasan: error.message, status: 500 };
    const l = langkah(lama?.value ?? null);
    if ('batal' in l) return { ok: false, alasan: l.batal, status: l.status ?? 400 };
    const pada = new Date(Math.max(Date.now(), lama?.updated_at ? Date.parse(lama.updated_at) + 1 : 0)).toISOString();
    const isi = { value: l.tulis as Json, updated_at: pada };
    if (!lama) {
      const { error: e } = await db.from('app_settings').insert({ key: kunci, ...isi });
      if (!e) return { ok: true, hasil: l.hasil, pada };
      if (e.code !== '23505') return { ok: false, alasan: e.message, status: 500 };
      continue;
    }
    const q = db.from('app_settings').update(isi).eq('key', kunci);
    const { data, error: e } = await (lama.updated_at ? q.eq('updated_at', lama.updated_at) : q.is('updated_at', null)).select('key');
    if (e) return { ok: false, alasan: e.message, status: 500 };
    if (data?.length) return { ok: true, hasil: l.hasil, pada };
  }
  return { ok: false, alasan: 'Data sedang disimpan orang lain - coba lagi sebentar.', status: 409 };
}
