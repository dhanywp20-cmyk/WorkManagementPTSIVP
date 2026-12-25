import { ingat } from '@/lib/umum/cache-singkat';
import { supabase } from '@/lib/supabase/klien';
import type { User } from '../../shared';

export interface LingkupNotif {
  pengguna: User;
  peran: string;
  admin: boolean;
  kelompok: string;
  namaPenanggung: string[];
  dalamLingkup: (nama?: string | null) => boolean;
}

interface PilihanLingkup {
  pengguna: User;
  peran: string;
  admin: boolean;
  kelompokAwal: string;
  batasiLingkup: boolean;
  kelompokDiizinkan: string[];
}

const kunciNama = (nama?: string | null) => String(nama ?? '').trim().toLowerCase();

export async function muatLingkup({
  pengguna, peran, admin, kelompokAwal, batasiLingkup, kelompokDiizinkan,
}: PilihanLingkup): Promise<LingkupNotif> {
  let namaAnggota: string = pengguna.full_name;
  let kelompok = kelompokAwal;
  const kelompokDariNama = new Map<string, string>();

  try {
    const { data: anggota } = await ingat('team_members:nama-kelompok',
      () => supabase.from('team_members').select('name, team_type, username'));
    for (const m of anggota ?? []) {
      if (m?.name && m?.team_type) kelompokDariNama.set(kunciNama(m.name), String(m.team_type));
    }
    const saya = (anggota ?? []).find(m => (m.username ?? '').toLowerCase().trim() === pengguna.username.toLowerCase().trim());
    if (saya?.name) namaAnggota = saya.name;
    if (saya?.team_type) kelompok = saya.team_type;
  } catch { }

  try {
    const { data: akun } = await ingat('users:team-kelompok',
      () => supabase.from('users').select('full_name, team_type').eq('role', 'team'));
    for (const u of akun ?? []) {
      const nama = kunciNama(u?.full_name);
      if (nama && u?.team_type && !kelompokDariNama.has(nama)) kelompokDariNama.set(nama, String(u.team_type));
    }
  } catch { }

  return {
    pengguna, peran, admin, kelompok,
    namaPenanggung: [...new Set([namaAnggota, pengguna.full_name].filter(Boolean))],
    dalamLingkup: nama => {
      if (!batasiLingkup) return true;
      const k = kelompokDariNama.get(kunciNama(nama));
      return !k || kelompokDiizinkan.includes(k);
    },
  };
}

export function gabungUnik<T extends { id: string }>(...daftar: (T[] | null | undefined)[]): T[] {
  const hasil = new Map<string, T>();
  for (const baris of daftar.flatMap(d => d ?? [])) if (!hasil.has(baris.id)) hasil.set(baris.id, baris);
  return [...hasil.values()];
}
