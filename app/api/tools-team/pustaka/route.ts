import { POLA_ID } from '@/lib/umum/id-sah';
import { NextRequest, NextResponse } from 'next/server';
import { pastikanMasuk } from '@/lib/auth/penjaga-admin';
import { getAdminClient } from '@/lib/supabase/admin';
import { hasFullAccess } from '@/lib/pengguna/wewenang';
import { pimpinanDiDb } from '@/lib/pengguna/pimpinan';
import { bolehLihatPustaka, bolehUbahEntri, KODE_JENIS, periksaEntri } from '@/lib/pustaka/inti';
import { MAKS_IMPOR } from '@/lib/pustaka/impor';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const TABEL = 'tools_pustaka';
const MAKS_ENTRI = 2000;
const gagal = (alasan: string, status = 400) => NextResponse.json({ ok: false, alasan }, { status });
type Db = ReturnType<typeof getAdminClient>;

async function hakPustaka(db: Db, userId: string): Promise<{ atur: boolean; admin: boolean }> {
  const { data } = await db.from('users').select('role, access_level').eq('id', userId).maybeSingle();
  const u = data as { role?: string; access_level?: string } | null;
  if (!hasFullAccess(u) || (await pimpinanDiDb(db, userId))) return { atur: false, admin: false };
  const r = (u?.role ?? '').toLowerCase();
  return { atur: true, admin: r === 'admin' || r === 'superadmin' };
}

async function cekPemilik(db: Db, id: string, akun: { id: string; admin: boolean }): Promise<NextResponse | null> {
  const { data } = await db.from(TABEL).select('dibuat_oleh').eq('id', id).maybeSingle();
  if (!data) return gagal('Entri tidak ditemukan.', 404);
  if (!bolehUbahEntri(akun, (data as { dibuat_oleh: string | null }).dibuat_oleh)) {
    return gagal('Entri ini dibuat orang lain - hanya pembuatnya atau Admin yang boleh mengubah / menghapusnya.', 403);
  }
  return null;
}

export async function GET(req: NextRequest) {
  const jaga = await pastikanMasuk(req);
  if (!jaga.ok) return gagal(jaga.alasan, jaga.status);
  const db = getAdminClient();
  const { data: u } = await db.from('users').select('role, allowed_menus, pimpinan').eq('id', jaga.user.id).maybeSingle();
  if (!bolehLihatPustaka(u as Parameters<typeof bolehLihatPustaka>[0])) return gagal('Pustaka hanya untuk akun yang diberi izin.', 403);
  const minta = (req.nextUrl.searchParams.get('jenis') ?? '').split(',').map(x => x.trim()).filter(Boolean);
  if (minta.some(j => !KODE_JENIS.includes(j))) return gagal('Jenis pustaka tidak dikenal.');
  let q = db.from(TABEL).select(minta.length
    ? 'id, jenis, nama, data, diubah_oleh_nama, updated_at, dibuat_oleh'
    : 'id, jenis, nama, ringkas:data->ringkas, kategori:data->kategori, diubah_oleh_nama, updated_at, dibuat_oleh')
    .order('nama', { ascending: true }).limit(MAKS_ENTRI);
  if (minta.length) q = q.in('jenis', minta);
  const [{ data, error }, hak] = await Promise.all([q, hakPustaka(db, jaga.user.id)]);
  if (error) return gagal(error.message, 500);
  const akun = { id: jaga.user.id, admin: hak.admin };
  const entri = ((data ?? []) as unknown as ({ dibuat_oleh: string | null } & Record<string, unknown>)[])
    .map(({ dibuat_oleh, ...e }) => ({ ...e, bolehUbah: hak.atur && bolehUbahEntri(akun, dibuat_oleh) }));
  return NextResponse.json({ ok: true, entri, bolehAtur: hak.atur });
}

export async function POST(req: NextRequest) {
  const jaga = await pastikanMasuk(req);
  if (!jaga.ok) return gagal(jaga.alasan, jaga.status);
  const db = getAdminClient();
  const hak = await hakPustaka(db, jaga.user.id);
  if (!hak.atur) return gagal('Hanya Admin yang boleh mengubah Pustaka.', 403);
  let b: Record<string, unknown>;
  try { b = await req.json(); } catch { return gagal('Body tidak sah.'); }
  const oleh = jaga.user.full_name ?? jaga.user.username ?? null;
  if (b.impor) return impor(db, b.impor, { id: jaga.user.id, admin: hak.admin, oleh });
  const cek = periksaEntri(b.jenis, b.nama, b.data);
  if (!cek.ok) return gagal(cek.alasan);
  const isi = { jenis: cek.jenis, nama: cek.nama, data: cek.data, diubah_oleh_nama: oleh, updated_at: new Date().toISOString() };

  if (typeof b.id === 'string' && b.id) {
    if (!POLA_ID.test(b.id)) return gagal('ID tidak sah.');
    const tolak = await cekPemilik(db, b.id, { id: jaga.user.id, admin: hak.admin });
    if (tolak) return tolak;
    const { data, error } = await db.from(TABEL).update(isi).eq('id', b.id).select('id, jenis, nama, data, diubah_oleh_nama, updated_at').maybeSingle();
    if (error) return gagal(error.message, 500);
    if (!data) return gagal('Entri tidak ditemukan.', 404);
    return NextResponse.json({ ok: true, entri: { ...data, bolehUbah: true } });
  }
  const { count } = await db.from(TABEL).select('id', { count: 'exact', head: true });
  if ((count ?? 0) >= MAKS_ENTRI) return gagal(`Pustaka penuh (maks ${MAKS_ENTRI} entri) - hapus entri yang tidak dipakai.`);
  const { data, error } = await db.from(TABEL).insert({ ...isi, dibuat_oleh: jaga.user.id }).select('id, jenis, nama, data, diubah_oleh_nama, updated_at').single();
  if (error) return gagal(error.message, 500);
  return NextResponse.json({ ok: true, entri: { ...data, bolehUbah: true } });
}

async function impor(db: Db, masuk: unknown, akun: { id: string; admin: boolean; oleh: string | null }) {
  const m = (masuk && typeof masuk === 'object' ? masuk : {}) as { jenis?: unknown; entri?: unknown };
  if (!Array.isArray(m.entri) || !m.entri.length) return gagal('Tidak ada baris untuk diimpor.');
  if (m.entri.length > MAKS_IMPOR) return gagal(`Maksimal ${MAKS_IMPOR} baris sekali impor.`);
  type Isi = { jenis: string; nama: string; data: Record<string, string | number>; diubah_oleh_nama: string | null; updated_at: string };
  const sekarang = new Date().toISOString(), baru: (Isi & { dibuat_oleh: string })[] = [], ubah: { id: string; isi: Isi }[] = [];
  for (const [i, x] of (m.entri as Record<string, unknown>[]).entries()) {
    const cek = periksaEntri(m.jenis, x?.nama, x?.data);
    if (!cek.ok) return gagal(`Baris ${i + 1}: ${cek.alasan}`);
    const isi = { jenis: cek.jenis, nama: cek.nama, data: cek.data, diubah_oleh_nama: akun.oleh, updated_at: sekarang };
    if (typeof x.id === 'string' && x.id) { if (!POLA_ID.test(x.id)) return gagal(`Baris ${i + 1}: ID tidak sah.`); ubah.push({ id: x.id, isi }); } else baru.push({ ...isi, dibuat_oleh: akun.id });
  }
  if (ubah.length) {
    const { data } = await db.from(TABEL).select('id, jenis, dibuat_oleh').in('id', ubah.map(u => u.id));
    const ada = new Map(((data ?? []) as { id: string; jenis: string; dibuat_oleh: string | null }[]).map(r => [r.id, r]));
    const tolak = ubah.find(u => { const r = ada.get(u.id); return !r || r.jenis !== u.isi.jenis || !bolehUbahEntri(akun, r.dibuat_oleh); });
    if (tolak) return gagal(`"${tolak.isi.nama}" tidak ditemukan atau dibuat orang lain - muat ulang lalu impor lagi.`, 403);
  }
  if (baru.length) {
    const { count } = await db.from(TABEL).select('id', { count: 'exact', head: true });
    if ((count ?? 0) + baru.length > MAKS_ENTRI) return gagal(`Pustaka akan melebihi ${MAKS_ENTRI} entri - sisa kuota ${Math.max(0, MAKS_ENTRI - (count ?? 0))}.`);
    const { error } = await db.from(TABEL).insert(baru);
    if (error) return gagal(error.message, 500);
  }
  for (const u of ubah) {
    const { error } = await db.from(TABEL).update(u.isi).eq('id', u.id);
    if (error) return gagal(error.message, 500);
  }
  return NextResponse.json({ ok: true, baru: baru.length, diperbarui: ubah.length });
}

export async function DELETE(req: NextRequest) {
  const jaga = await pastikanMasuk(req);
  if (!jaga.ok) return gagal(jaga.alasan, jaga.status);
  const db = getAdminClient();
  const hak = await hakPustaka(db, jaga.user.id);
  if (!hak.atur) return gagal('Hanya Admin yang boleh mengubah Pustaka.', 403);
  const id = req.nextUrl.searchParams.get('id') ?? '';
  if (!POLA_ID.test(id)) return gagal('ID tidak sah.');
  const tolak = await cekPemilik(db, id, { id: jaga.user.id, admin: hak.admin });
  if (tolak) return tolak;
  const { error } = await db.from(TABEL).delete().eq('id', id);
  if (error) return gagal(error.message, 500);
  return NextResponse.json({ ok: true });
}
