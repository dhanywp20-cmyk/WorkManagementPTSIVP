import type { getAdminClient } from '@/lib/supabase/admin';
import { bersihkanSvgKoneksi, bolehUbahTautan, statusRuangan } from '@/lib/tools/desain-ruang';

type Db = ReturnType<typeof getAdminClient>;
interface Sumber { id: string; nama: string; svg: string | null; updated_at: string }
interface Akun { id: string; nama: string; role: string | null }
interface RuangRequest { id: string; project_name: string; room_name: string | null; status: string; rooms: { room_name?: string; status?: string }[] | null }

export interface HasilSinkron { diperbarui: number; terkunci: number; gagal: number }

export async function sinkronkanTautanScreen(db: Db, sumber: Sumber, akun: Akun): Promise<HasilSinkron> {
  const hasil: HasilSinkron = { diperbarui: 0, terkunci: 0, gagal: 0 };
  const { data: tautan, error } = await db.from('request_screen_connection').select('id, request_id, room_idx, svg').eq('led_id', sumber.id);
  if (error) return { ...hasil, gagal: 1 };
  if (!tautan?.length) return hasil;
  const svg = bersihkanSvgKoneksi(sumber.svg);
  if (!svg) return { ...hasil, gagal: tautan.length };
  const { data: req, error: galatReq } = await db.from('project_requests').select('id, project_name, room_name, status, rooms').in('id', [...new Set(tautan.map(t => t.request_id))]);
  if (galatReq) return { ...hasil, gagal: tautan.length };
  const peta = new Map(((req ?? []) as unknown as RuangRequest[]).map(r => [r.id, r]));
  for (const t of tautan) {
    const r = peta.get(t.request_id);
    if (!r || !bolehUbahTautan(akun.role, statusRuangan(r, t.room_idx)).ok) { hasil.terkunci++; continue; }
    const dasar = { nama: sumber.nama.slice(0, 160), sumber_diubah_at: sumber.updated_at }, sama = t.svg === svg;
    const { error: galat } = await db.from('request_screen_connection').update(sama ? dasar : { ...dasar, svg, updated_at: new Date().toISOString() }).eq('id', t.id);
    if (galat) { hasil.gagal++; continue; }
    if (sama) continue;
    hasil.diperbarui++;
    const ruang = (t.room_idx === 0 ? r.room_name : r.rooms?.[t.room_idx - 1]?.room_name)?.trim() || `Ruangan ${t.room_idx + 1}`;
    await db.from('audit_trail').insert({ user_id: akun.id, user_name: akun.nama, action: 'update', module: 'project', target_id: r.id, target_name: r.project_name,
      notes: `Screen Connection ${sumber.nama} ikut diperbarui saat hitungan LED disimpan (${ruang})` });
  }
  return hasil;
}

export const teksSinkron = (h: HasilSinkron | undefined): string => (!h ? '' : [
  h.diperbarui ? `Gambar di ${h.diperbarui} Request Design ikut diperbarui.` : '',
  h.terkunci ? `${h.terkunci} Request Design tidak ikut berubah karena ruangannya terkunci (misalnya sudah Completed).` : '',
  h.gagal ? `${h.gagal} Request Design gagal diperbarui - tekan Perbarui di sana.` : '',
].filter(Boolean).join(' '));
