import type { SupabaseClient } from '@supabase/supabase-js';

export interface PenggunaBriefing {
  id: string;
  full_name: string | null;
  phone_number: string | null;
  team_type: string | null;
  jabatan: string | null;
  role: string | null;
  atasan_id: string | null;
  access_level: string | null;
  telegram_chat_id: string | null;
}

export async function muatPengguna(db: SupabaseClient): Promise<PenggunaBriefing[]> {
  const { data: semuaUser } = await db
    .from('users')
    .select('id, full_name, phone_number, team_type, jabatan, role, atasan_id, access_level, telegram_chat_id');
  return ((semuaUser ?? []) as PenggunaBriefing[]).filter(u => u.full_name);
}

export const adalahAdmin = (u: PenggunaBriefing) =>
  ['admin', 'superadmin'].includes((u.role ?? '').toLowerCase()) || u.access_level === 'full';

export const adalahManager = (u: PenggunaBriefing) => /manager/i.test(u.jabatan ?? '');

export const anggotaPTS = (daftar: PenggunaBriefing[]) => daftar.filter(u => (u.team_type ?? '').startsWith('Team PTS'));
