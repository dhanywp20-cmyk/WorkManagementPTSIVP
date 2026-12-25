'use client';

import type { Dispatch, SetStateAction } from 'react';
import { Modal, TombolModal } from '@/components';
import { supabase } from '@/lib/supabase/klien';
import { ProjectRequest } from '../shared';

export interface ModalHapusMassalProps {
  bulkConfirm: boolean;
  notify: (type: "success" | "error" | "info", msg: string) => void;
  selectedIds: Set<string>;
  setBulkConfirm: Dispatch<SetStateAction<boolean>>;
  setBulkDeleting: Dispatch<SetStateAction<boolean>>;
  setRequests: Dispatch<SetStateAction<ProjectRequest[]>>;
  setSelectMode: Dispatch<SetStateAction<boolean>>;
  setSelectedIds: Dispatch<SetStateAction<Set<string>>>;
}

export function ModalHapusMassal({ bulkConfirm, notify, selectedIds, setBulkConfirm, setBulkDeleting, setRequests, setSelectMode, setSelectedIds }: ModalHapusMassalProps) {
  if (!bulkConfirm) return null;
  const hapus = async () => {
    setBulkConfirm(false); setBulkDeleting(true);
    const { error } = await supabase.from('project_requests').delete().in('id', Array.from(selectedIds));
    if (!error) { setRequests(p => p.filter(r => !selectedIds.has(r.id))); setSelectedIds(new Set()); setSelectMode(false); }
    else notify('error', 'Gagal: ' + error.message);
    setBulkDeleting(false);
  };
  return (
    <Modal buka onTutup={() => setBulkConfirm(false)} judul={`Hapus ${selectedIds.size} Request?`} keterangan="Tindakan ini tidak dapat dibatalkan." ukuran="sm"
      footer={<>
        <TombolModal onClick={() => setBulkConfirm(false)}>Batal</TombolModal>
        <TombolModal jenis="bahaya" onClick={() => { void hapus(); }}>Ya, Hapus Permanen</TombolModal>
      </>}>
      <p className="text-sm text-slate-600">Anda akan menghapus <strong>{selectedIds.size} request project</strong> yang dipilih secara permanen.</p>
    </Modal>
  );
}
