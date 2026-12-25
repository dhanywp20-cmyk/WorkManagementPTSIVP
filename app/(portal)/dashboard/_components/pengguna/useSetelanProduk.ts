'use client';

import { useState, type Dispatch, type SetStateAction } from 'react';
import { supabase } from '@/lib/supabase/klien';
import { KUNCI_PENGATURAN } from '@/lib/pengaturan/kunci';
import { adminUpdateUser } from '@/lib/pengguna/kelola-akun';
import type { ConfirmState } from '@/components';
import { User } from '../shared';

export interface SetelanProdukParams {
  notify: (type: 'success' | 'error' | 'info', msg: string) => void;
  setSaving: Dispatch<SetStateAction<boolean>>;
  fetchAll: () => Promise<void>;
  setConfirmState: Dispatch<SetStateAction<ConfirmState | null>>;
  managerUserId: string;
  allUsers: User[];
  setAllUsers: Dispatch<SetStateAction<User[]>>;
}

export function useSetelanProduk({ notify, setSaving, fetchAll, setConfirmState, managerUserId, allUsers, setAllUsers }: SetelanProdukParams) {
  const [prodType, setProdType] = useState('');
  const [prodTeamTypes, setProdTeamTypes] = useState<string[]>([]);
  const [savingMgr, setSavingMgr] = useState(false);
  const [internalSearch, setInternalSearch] = useState('');
  const [savingInternal, setSavingInternal] = useState<string | null>(null);
  const toggleProdTeamType = (tt: string) => {
    setProdTeamTypes(prev => prev.includes(tt) ? prev.filter(x => x !== tt) : [...prev, tt]);
  };
  const handleAddProdSup = async () => {
    if (!prodType || prodTeamTypes.length === 0) { notify('error', 'Pilih tipe produk & minimal 1 tim.'); return; }
    setSaving(true);
    const { error } = await supabase.from('product_team_map').upsert({ product_type: prodType, team_types: prodTeamTypes }, { onConflict: 'product_type' });
    if (error) notify('error', 'Gagal: ' + error.message);
    else { notify('success', 'Routing tipe produk disimpan.'); setProdType(''); setProdTeamTypes([]); await fetchAll(); }
    setSaving(false);
  };
  const handleDeleteProdSup = (id: string) => {
    setConfirmState({ message: 'Hapus routing tipe produk ini?', danger: true, confirmLabel: 'Hapus', onConfirm: async () => {
      const { data, error } = await supabase.from('product_team_map').delete().eq('id', id).select('id');
      if (error || !data || data.length === 0) { notify('error', 'Gagal menghapus routing.'); return; }
      notify('success', 'Dihapus.'); await fetchAll();
    }});
  };
  const handleSaveManager = async () => {
    if (!managerUserId) { notify('error', 'Pilih akun Manager.'); return; }
    setSavingMgr(true);
    const { error } = await supabase.from('app_settings').upsert({ key: KUNCI_PENGATURAN.MANAGER, value: managerUserId }, { onConflict: 'key' });
    if (error) notify('error', 'Gagal: ' + error.message);
    else notify('success', 'Akun Manager disimpan.');
    setSavingMgr(false);
  };
  const getSupervisorsForTeam = (teamType: string): string =>
    allUsers.filter(u => u.team_type === teamType && u.jabatan === 'Supervisor').map(u => u.full_name).join(', ') || '— (belum ada Supervisor di tim ini)';
  const handleToggleInternalSales = async (userId: string, current: boolean) => {
    setSavingInternal(userId);
    const { error } = await adminUpdateUser(userId, { is_internal_sales: !current });
    if (error) notify('error', 'Gagal: ' + error.message);
    else { setAllUsers(prev => prev.map(u => u.id === userId ? { ...u, is_internal_sales: !current } : u)); notify('success', !current ? 'Ditandai Internal.' : 'Ditandai External.'); }
    setSavingInternal(null);
  };

  return {
    prodType, setProdType, prodTeamTypes, savingMgr, internalSearch, setInternalSearch, savingInternal,
    toggleProdTeamType, handleAddProdSup, handleDeleteProdSup, handleSaveManager, getSupervisorsForTeam,
    handleToggleInternalSales,
  };
}
