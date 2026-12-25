'use client';

import { supabase } from '@/lib/supabase/klien';
import { TeamUser, GuestUser } from '../shared';
import { bolehDitugaskanOleh } from '@/lib/pengguna/tim';
import { muatIdPimpinan } from '@/lib/pengguna/pimpinan';
import { namaKelompokCabang } from '@/lib/kelompok/inti';

export interface MuatPenggunaKonteks {
  setGuestUsers: import("react").Dispatch<import("react").SetStateAction<GuestUser[]>>;
  setPtsCabangUsers: import("react").Dispatch<import("react").SetStateAction<{ id: string; full_name: string; pts_daerah: string | null; }[]>>;
  setTeamUsers: import("react").Dispatch<import("react").SetStateAction<TeamUser[]>>;
}

export function useMuatPengguna(k: MuatPenggunaKonteks) {
  const { setGuestUsers, setPtsCabangUsers, setTeamUsers } = k;
  const fetchTeamUsers = async () => {
    const { data } = await supabase.from('users').select('id, username, full_name, role, team_type, phone_number, sales_division, allowed_menus, jabatan, bisa_ditugaskan').order('full_name');
    if (data) setTeamUsers((data as TeamUser[]).filter((u: TeamUser) => bolehDitugaskanOleh(u, true) && u.role !== 'admin' && u.role !== 'superadmin'));
  };

  const fetchGuestUsers = async () => {
    const { data } = await supabase
      .from('users')
      .select('id, username, full_name, role, phone_number, sales_division, is_internal_sales')
      .eq('role', 'guest')
      .order('full_name');
    if (data) {
      const idPim = await muatIdPimpinan(supabase);
      setGuestUsers((data as GuestUser[]).filter(u => !idPim.has(u.id)));
    }
  };

  const fetchPTSCabangUsers = async () => {
    const cabang = namaKelompokCabang();
    if (cabang.length === 0) { setPtsCabangUsers([]); return; }
    const { data } = await supabase.from('users').select('id, full_name, pts_daerah')
      .in('team_type', cabang).order('full_name');
    if (data) setPtsCabangUsers(data as { id: string; full_name: string; pts_daerah: string | null }[]);
  };
  return { fetchTeamUsers, fetchGuestUsers, fetchPTSCabangUsers };
}
