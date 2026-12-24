import { KUNCI_DIVISI, KUNCI_MEREK } from './bawaan';
import { KUNCI_NAMA_MENU } from './nama-menu';
import type { BarisPengaturan } from './inti';

const SEGARKAN_DETIK = 60;
const BATAS_TUNGGU_MS = 1500;

export async function bacaPengaturanAwal(): Promise<BarisPengaturan[] | null> {
  const alamat = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const kunci = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!alamat || !kunci) return null;
  try {
    const tanya = new URLSearchParams({ select: 'key,value', key: `in.(${[KUNCI_MEREK, KUNCI_DIVISI, KUNCI_NAMA_MENU].join(',')})` });
    const r = await fetch(`${alamat}/rest/v1/app_settings?${tanya}`, {
      headers: { apikey: kunci, Accept: 'application/json' },
      next: { revalidate: SEGARKAN_DETIK },
      signal: AbortSignal.timeout(BATAS_TUNGGU_MS),
    });
    if (!r.ok) return null;
    const isi: unknown = await r.json();
    return Array.isArray(isi) ? (isi as BarisPengaturan[]) : null;
  } catch { return null; }
}
