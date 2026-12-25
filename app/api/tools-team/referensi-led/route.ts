import { NextRequest, NextResponse } from 'next/server';
import { pastikanMenu } from '@/lib/auth/penjaga-admin';
import { getAdminClient } from '@/lib/supabase/admin';
import { hasFullAccess } from '@/lib/pengguna/wewenang';
import { PESAN_HANYA_LIHAT } from '@/lib/pengguna/pimpinan';
import { bersihkanReferensiLED, KUNCI_REFERENSI_LED, pulihkanReferensiLED, type RefLED } from '@/lib/tools/desain-ruang';
import { bacaPemilik, BAWAAN_REF_LED, gabungPerubahan, lengkapiRefLama, masalahRef, pemilikBaru, type PemilikRef, type Selisih, selisihRef, terapkanHak } from '@/lib/av/led/referensi';
import { ubahSetelanBersama } from '@/lib/pengaturan/setelan-bersama-server';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const gagal = (alasan: string, status = 400) => NextResponse.json({ ok: false, alasan }, { status });

interface Tersimpan { ref: RefLED; tim: boolean; pemilik: Record<string, PemilikRef>; oleh: string | null }
interface Akun { id: string; nama: string; admin: boolean; pimpinan: boolean }

async function penjaga(req: NextRequest) {
  const jaga = await pastikanMenu(req, 'tools-team');
  if (!jaga.ok) return gagal(jaga.alasan, jaga.status);
  const db = getAdminClient();
  const { data } = await db.from('users').select('role, access_level, pimpinan').eq('id', jaga.user.id).maybeSingle();
  const u = data as { role?: string; access_level?: string; pimpinan?: boolean | null } | null;
  const pimpinan = u?.pimpinan === true;
  const akun: Akun = { id: jaga.user.id, nama: jaga.user.full_name ?? jaga.user.username ?? '', admin: !pimpinan && hasFullAccess(u), pimpinan };
  return { db, akun };
}

function baca(nilai: unknown): Tersimpan {
  const v = nilai as { v?: number; data?: unknown; pemilik?: unknown; oleh?: string } | null;
  const ref = v?.data ? pulihkanReferensiLED(v.data) : null;
  if (!ref) return { ref: BAWAAN_REF_LED, tim: false, pemilik: {}, oleh: null };
  return { ref: v?.v === 2 ? ref : lengkapiRefLama(ref), tim: true, pemilik: bacaPemilik(v?.pemilik), oleh: v?.oleh ?? null };
}

const jawab = (t: Tersimpan, akun: Akun, pada: string | null, tambahan: Record<string, unknown> = {}) => NextResponse.json({
  ok: true, bolehUbah: akun.admin, bolehTambah: !akun.pimpinan, referensi: t.tim ? t.ref : null, oleh: t.oleh, diubahPada: pada,
  penambah: Object.fromEntries(Object.entries(t.pemilik).map(([k, p]) => [k, p.nama])),
  milik: Object.entries(t.pemilik).filter(([, p]) => p.id === akun.id).map(([k]) => k), ...tambahan,
}, { headers: { 'Cache-Control': 'private, no-store' } });

export async function GET(req: NextRequest) {
  const p = await penjaga(req);
  if (p instanceof NextResponse) return p;
  const { data, error } = await p.db.from('app_settings').select('value, updated_at').eq('key', KUNCI_REFERENSI_LED).maybeSingle();
  if (error) return gagal(error.message, 500);
  return jawab(baca(data?.value ?? null), p.akun, data?.updated_at ?? null);
}

export async function PUT(req: NextRequest) {
  const p = await penjaga(req);
  if (p instanceof NextResponse) return p;
  const { db, akun } = p;
  if (akun.pimpinan) return gagal(PESAN_HANYA_LIHAT, 403);
  let b: Record<string, unknown>;
  try { b = await req.json(); } catch { return gagal('Body tidak sah.'); }
  if (b.isi === undefined) return gagal('Halaman ini versi lama - muat ulang (Ctrl + F5) lalu simpan lagi.', 409);
  const dasar = pulihkanReferensiLED(b.dasar), isi = bersihkanReferensiLED(b.isi);
  if (!dasar || !isi) return gagal('Tabel referensi tidak sah - periksa isian yang kosong atau di luar batas.');

  const h = await ubahSetelanBersama<{ baru: Tersimpan; dilewati: number; selisih: Selisih }>(db, KUNCI_REFERENSI_LED, nilai => {
    const kini = baca(nilai);
    const gabung = gabungPerubahan({ dasar, isi, sekarang: kini.ref });
    const { hasil, dilewati } = terapkanHak({ sekarang: kini.ref, gabung, bolehUbah: k => akun.admin || kini.pemilik[k]?.id === akun.id });
    const masalah = masalahRef(hasil);
    if (masalah) return { batal: masalah };
    const ref = bersihkanReferensiLED(hasil);
    if (!ref) return { batal: 'Referensi tim penuh atau isiannya di luar batas (maks 500 modul, 200 sending card, 200 video processor, 100 brand).' };
    const selisih = selisihRef(kini.ref, ref);
    const baru: Tersimpan = { ref, tim: true, pemilik: pemilikBaru(kini.ref, ref, kini.pemilik, { id: akun.id, nama: akun.nama }), oleh: selisih.total ? akun.nama : kini.oleh };
    return { tulis: { v: 2, data: baru.ref, pemilik: baru.pemilik, oleh: baru.oleh }, hasil: { baru, dilewati, selisih } };
  });
  if (!h.ok) return gagal(h.alasan, h.status);
  return jawab(h.hasil.baru, akun, h.pada, { dilewati: h.hasil.dilewati, selisih: h.hasil.selisih });
}

export async function DELETE(req: NextRequest) {
  const p = await penjaga(req);
  if (p instanceof NextResponse) return p;
  if (!p.akun.admin) return gagal('Hanya Admin / Full Access yang boleh mengembalikan referensi tim ke tabel bawaan.', 403);
  const { error } = await p.db.from('app_settings').delete().eq('key', KUNCI_REFERENSI_LED);
  if (error) return gagal(error.message, 500);
  return jawab(baca(null), p.akun, null);
}
