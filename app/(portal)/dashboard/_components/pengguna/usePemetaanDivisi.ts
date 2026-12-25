'use client';

import { useState, type Dispatch, type SetStateAction } from 'react';
import { supabase } from '@/lib/supabase/klien';
import type { ConfirmState } from '@/components';

export interface PemetaanDivisiParams {
  notify: (type: 'success' | 'error' | 'info', msg: string) => void;
  divSupMaps: { id: string; sales_division: string; supervisor_id: string; }[];
  setSaving: Dispatch<SetStateAction<boolean>>;
  fetchAll: () => Promise<void>;
  setConfirmState: Dispatch<SetStateAction<ConfirmState | null>>;
  divIvpMaps: { id: string; sales_division: string; ivp_id: string; brand_type?: string | null; }[];
}

export function usePemetaanDivisi({ notify, divSupMaps, setSaving, fetchAll, setConfirmState, divIvpMaps }: PemetaanDivisiParams) {
  const [atasanDiv, setAtasanDiv] = useState('');
  const [atasanSupId, setAtasanSupId] = useState('');
  const [ivpDiv, setIvpDiv] = useState('');
  const [ivpUserId, setIvpUserId] = useState('');
  const [ivpBrand, setIvpBrand] = useState<'MVI' | 'IVP'>('MVI');

  const handleAddAtasan = async () => {
    if (!atasanDiv || !atasanSupId) { notify('error', 'Pilih divisi dan atasan.'); return; }
    const existing = divSupMaps.find(m => m.sales_division === atasanDiv && m.supervisor_id === atasanSupId);
    if (existing) { notify('info', 'Mapping ini sudah ada.'); return; }
    setSaving(true);
    const { error } = await supabase.from('division_supervisor_mappings').insert([{ sales_division: atasanDiv, supervisor_id: atasanSupId }]);
    if (error) notify('error', 'Gagal: ' + error.message);
    else { notify('success', 'Mapping atasan ditambahkan.'); setAtasanDiv(''); setAtasanSupId(''); await fetchAll(); }
    setSaving(false);
  };

  const handleDeleteAtasan = (id: string) => {
    setConfirmState({ message: 'Hapus mapping atasan ini?', danger: true, confirmLabel: 'Hapus', onConfirm: async () => {
      const { data, error } = await supabase.from('division_supervisor_mappings').delete().eq('id', id).select('id');
      if (error || !data || data.length === 0) { notify('error', 'Gagal menghapus mapping.'); return; }
      notify('success', 'Dihapus.'); await fetchAll();
    }});
  };

  const handleAddIvp = async () => {
    if (!ivpDiv || !ivpUserId) { notify('error', 'Pilih divisi dan IVP & MVI Account.'); return; }
    const dupBrand = divIvpMaps.find(m => m.sales_division === ivpDiv && (m.brand_type ?? 'MVI') === ivpBrand);
    if (dupBrand) { notify('info', `Divisi ${ivpDiv} sudah punya Sales Internal untuk brand ${ivpBrand}. Hapus terlebih dahulu bila mau ganti.`); return; }
    setSaving(true);
    const { error } = await supabase.from('division_ivp_mappings').insert([{ sales_division: ivpDiv, ivp_id: ivpUserId, brand_type: ivpBrand }]);
    if (error) notify('error', 'Gagal: ' + error.message);
    else { notify('success', `Mapping ${ivpBrand} ditambahkan.`); setIvpDiv(''); setIvpUserId(''); await fetchAll(); }
    setSaving(false);
  };

  const handleDeleteIvp = (id: string) => {
    setConfirmState({ message: 'Hapus mapping IVP ini?', danger: true, confirmLabel: 'Hapus', onConfirm: async () => {
      const { data, error } = await supabase.from('division_ivp_mappings').delete().eq('id', id).select('id');
      if (error || !data || data.length === 0) { notify('error', 'Gagal menghapus mapping.'); return; }
      notify('success', 'Dihapus.'); await fetchAll();
    }});
  };

  return {
    atasanDiv, setAtasanDiv, atasanSupId, setAtasanSupId, ivpDiv, setIvpDiv, ivpUserId, setIvpUserId, ivpBrand,
    setIvpBrand, handleAddAtasan, handleDeleteAtasan, handleAddIvp, handleDeleteIvp,
  };
}
