'use client';

import { type Dispatch, type SetStateAction, useState } from 'react';
import { supabase } from '@/lib/supabase/klien';
import { Reminder } from '../shared';

export interface AksiMassalJadwalKonteks {
  filteredReminders: Reminder[];
  notify: (type: "success" | "error", msg: string) => void;
  setReminders: Dispatch<SetStateAction<Reminder[]>>;
}

export function useAksiMassalJadwal({ filteredReminders, notify, setReminders }: AksiMassalJadwalKonteks) {
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [bulkDeleting, setBulkDeleting] = useState(false);
  const [selectMode, setSelectMode] = useState(false);
  const [bulkConfirm, setBulkConfirm] = useState(false);

  const jalankanBulkDelete = async () => {
    setBulkConfirm(false); setBulkDeleting(true);
    const ids = Array.from(selectedIds);
    const batch = [...new Set(filteredReminders.filter(r => selectedIds.has(r.id) && r.batch_id).map(r => r.batch_id as string))];
    let { error } = await supabase.from('reminders').delete().in('id', ids);
    if (!error && batch.length) ({ error } = await supabase.from('reminders').delete().in('batch_id', batch));
    if (!error) {
      setReminders(p => p.filter(r => !selectedIds.has(r.id) && !(r.batch_id && batch.includes(r.batch_id))));
      setSelectedIds(new Set()); setSelectMode(false);
    }
    else notify('error', 'Gagal: ' + error.message);
    setBulkDeleting(false);
  };

  const toggleSelectId = (id: string) => setSelectedIds(prev => {
    const n = new Set(prev); n.has(id) ? n.delete(id) : n.add(id); return n;
  });

  const toggleSelectAll = () => setSelectedIds(prev =>
    prev.size === filteredReminders.length ? new Set() : new Set(filteredReminders.map(r => r.id))
  );
  return {
    jalankanBulkDelete, toggleSelectId, toggleSelectAll, selectedIds, setSelectedIds, bulkDeleting, selectMode,
    setSelectMode, bulkConfirm, setBulkConfirm,
  };
}
