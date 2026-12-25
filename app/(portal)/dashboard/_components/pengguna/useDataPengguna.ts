'use client';

import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase/klien';
import { KUNCI_PENGATURAN } from '@/lib/pengaturan/kunci';
import { User } from '../shared';

export function useDataPengguna() {
  const [allUsers, setAllUsers] = useState<User[]>([]);
  const [divSupMaps, setDivSupMaps] = useState<{ id: string; sales_division: string; supervisor_id: string }[]>([]);
  const [divIvpMaps, setDivIvpMaps] = useState<{ id: string; sales_division: string; ivp_id: string; brand_type?: string | null }[]>([]);
  const [userSupMaps, setUserSupMaps] = useState<{ id: string; user_id: string; supervisor_id: string }[]>([]);
  const [prodTeamMaps, setProdTeamMaps] = useState<{ id: string; product_type: string; team_types: string[] }[]>([]);
  const [managerUserId, setManagerUserId] = useState('');
  const [loadingData, setLoadingData] = useState(true);
  useEffect(() => { fetchAll(); }, []);

  const fetchAll = async () => {
    setLoadingData(true);
    const [usersRes, divSupRes, divIvpRes, userSupRes, atasanRes, prodRes, mgrRes, internalRes] = await Promise.all([
      supabase.from('users').select('id, username, full_name, role, team_type, sales_division, phone_number, jabatan').order('full_name'),
      supabase.from('division_supervisor_mappings').select('id,sales_division,supervisor_id').order('sales_division'),
      supabase.from('division_ivp_mappings').select('id,sales_division,ivp_id,brand_type').order('sales_division'),
      supabase.from('user_supervisor_mappings').select('id,user_id,supervisor_id'),
      supabase.from('users').select('id, atasan_id'),
      supabase.from('product_team_map').select('id,product_type,team_types').order('product_type'),
      supabase.from('app_settings').select('value').eq('key', KUNCI_PENGATURAN.MANAGER).maybeSingle(),
      supabase.from('users').select('id, is_internal_sales'),
    ]);
    if (usersRes.data) {
      const atasanMap = new Map<string, string | null>((atasanRes.data ?? []).map((r: { id: string; atasan_id: string | null }) => [r.id, r.atasan_id]));
      const internalMap = new Map<string, boolean>((internalRes.data ?? []).map((r: { id: string; is_internal_sales: boolean | null }) => [r.id, !!r.is_internal_sales]));
      setAllUsers(usersRes.data.map((u: User) => ({ ...u, atasan_id: atasanMap.get(u.id) ?? null, is_internal_sales: internalMap.get(u.id) ?? false })));
    }
    if (divSupRes.data) setDivSupMaps(divSupRes.data);
    if (divIvpRes.data) setDivIvpMaps(divIvpRes.data);
    if (userSupRes.data) setUserSupMaps(userSupRes.data);
    if (prodRes.data) setProdTeamMaps(prodRes.data as { id: string; product_type: string; team_types: string[] }[]);
    if (mgrRes.data?.value) setManagerUserId(String(mgrRes.data.value).replace(/^"|"$/g, ''));
    setLoadingData(false);
  };

  return {
    allUsers, setAllUsers, divSupMaps, divIvpMaps, userSupMaps, prodTeamMaps, managerUserId, setManagerUserId,
    loadingData, fetchAll,
  };
}
