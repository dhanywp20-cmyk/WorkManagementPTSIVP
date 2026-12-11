'use client';

import { supabase } from '@/lib/supabase';
import { Reminder } from './shared';

export interface AksiMassalJadwalKonteks {
  filteredReminders: Reminder[];
  notify: (type: "success" | "error", msg: string) => void;
  selectedIds: Set<string>;
  setBulkConfirm: import("react").Dispatch<import("react").SetStateAction<boolean>>;
  setBulkDeleting: import("react").Dispatch<import("react").SetStateAction<boolean>>;
  setReminders: import("react").Dispatch<import("react").SetStateAction<Reminder[]>>;
  setSelectMode: import("react").Dispatch<import("react").SetStateAction<boolean>>;
  setSelectedIds: import("react").Dispatch<import("react").SetStateAction<Set<string>>>;
}

export function useAksiMassalJadwal(k: AksiMassalJadwalKonteks) {
  const { filteredReminders, notify, selectedIds, setBulkConfirm, setBulkDeleting, setReminders, setSelectMode, setSelectedIds } = k;
  const jalankanBulkDelete = async () => {
    setBulkConfirm(false); setBulkDeleting(true);
    // Jadwal multi-hari: semua hari sebatch ikut terhapus, termasuk hari yang tersembunyi oleh filter.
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
  return { jalankanBulkDelete, toggleSelectId, toggleSelectAll };
}
