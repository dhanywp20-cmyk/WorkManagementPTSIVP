'use client';

import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase/klien';
import { pesanGalat } from '@/lib/galat/pesan';
import { JABATAN_CONFIG, JabatanType, JABATAN_CC_RULES, User } from '../shared';

export interface AturanCCParams {
  allUsers: User[];
  userSupMaps: { id: string; user_id: string; supervisor_id: string; }[];
  getUserById: (id: string) => User | undefined;
  divSupMaps: { id: string; sales_division: string; supervisor_id: string; }[];
  notify: (type: 'success' | 'error' | 'info', msg: string) => void;
  fetchAll: () => Promise<void>;
}

export function useAturanCC({ allUsers, userSupMaps, getUserById, divSupMaps, notify, fetchAll }: AturanCCParams) {
  const [selectedCCUserId, setSelectedCCUserId] = useState('');
  const [ccChecked, setCcChecked] = useState<Set<string>>(new Set());
  const [ccSaving, setCcSaving] = useState(false);

  const ccEligibleUsers = allUsers.filter(u =>
    u.role?.toLowerCase() === 'guest' && u.jabatan && u.sales_division && u.sales_division !== 'IVP'
  ).sort((a, b) => {
    const ta = JABATAN_CONFIG[a.jabatan as JabatanType]?.tier ?? 0;
    const tb = JABATAN_CONFIG[b.jabatan as JabatanType]?.tier ?? 0;
    return ta - tb;
  });

  useEffect(() => {
    if (!selectedCCUserId) { setCcChecked(new Set()); return; }
    const existing = userSupMaps.filter(m => m.user_id === selectedCCUserId).map(m => m.supervisor_id);
    setCcChecked(new Set(existing));
  }, [selectedCCUserId, userSupMaps]);

  const getAutoSuggestedCC = (userId: string): string[] => {
    const user = getUserById(userId);
    if (!user?.jabatan || !user.sales_division) return [];
    const ccJabatan = JABATAN_CC_RULES[user.jabatan as JabatanType] ?? [];
    const supIds = divSupMaps
      .filter(m => m.sales_division === user.sales_division)
      .map(m => m.supervisor_id);
    return allUsers
      .filter(u => supIds.includes(u.id) && u.jabatan && ccJabatan.includes(u.jabatan as JabatanType))
      .map(u => u.id);
  };

  const handleSaveUserCC = async () => {
    if (!selectedCCUserId) return;
    setCcSaving(true);
    try {
      const { data: terhapus, error: galatHapus } = await supabase.from('user_supervisor_mappings')
        .delete().eq('user_id', selectedCCUserId).select('id');
      if (galatHapus) { notify('error', 'Gagal menghapus mapping lama: ' + galatHapus.message); setCcSaving(false); return; }
      const toInsert = Array.from(ccChecked).map(supId => ({ user_id: selectedCCUserId, supervisor_id: supId }));
      if (toInsert.length > 0) {
        const { error } = await supabase.from('user_supervisor_mappings').insert(toInsert);
        if (error) { notify('error', 'Gagal: ' + error.message); setCcSaving(false); return; }
      }
      void terhapus;
      notify('success', 'CC mapping disimpan.');
      await fetchAll();
    } catch (e) { notify('error', pesanGalat(e)); }
    setCcSaving(false);
  };

  const selectedUserObj = selectedCCUserId ? getUserById(selectedCCUserId) : null;
  const selectedJabatan = selectedUserObj?.jabatan as JabatanType | undefined;
  const autoSuggested = selectedCCUserId ? getAutoSuggestedCC(selectedCCUserId) : [];

  const potentialCCTargets = selectedUserObj ? allUsers.filter(u => {
    if (u.id === selectedCCUserId) return false;
    if (!u.jabatan) return false;
    const targetTier = JABATAN_CONFIG[u.jabatan as JabatanType]?.tier ?? 0;
    const selfTier = JABATAN_CONFIG[selectedJabatan as JabatanType]?.tier ?? 0;
    return targetTier > selfTier;
  }).sort((a, b) => {
    const ta = JABATAN_CONFIG[a.jabatan as JabatanType]?.tier ?? 0;
    const tb = JABATAN_CONFIG[b.jabatan as JabatanType]?.tier ?? 0;
    return tb - ta;
  }) : [];

  return {
    selectedCCUserId, setSelectedCCUserId, ccChecked, setCcChecked, ccSaving, ccEligibleUsers, handleSaveUserCC,
    selectedUserObj, selectedJabatan, autoSuggested, potentialCCTargets,
  };
}
