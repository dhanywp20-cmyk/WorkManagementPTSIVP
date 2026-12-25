'use client';

import type { Dispatch, SetStateAction } from 'react';
import { ModalTolak } from '@/components';
import { ProjectRequest } from '../shared';

export interface ModalTolakRequestProps {
  handleRejectConfirm: () => Promise<void>;
  rejectModal: { open: boolean; req: ProjectRequest | null; };
  rejectNote: string;
  rejectSaving: boolean;
  setRejectModal: Dispatch<SetStateAction<{ open: boolean; req: ProjectRequest | null; }>>;
  setRejectNote: Dispatch<SetStateAction<string>>;
}

export function ModalTolakRequest({ handleRejectConfirm, rejectModal, rejectNote, rejectSaving, setRejectModal, setRejectNote }: ModalTolakRequestProps) {
  if (!rejectModal.open || !rejectModal.req) return null;
  return (
    <ModalTolak buka onTutup={() => setRejectModal({ open: false, req: null })} judul="Tolak Request" keterangan={rejectModal.req.project_name}
      lapisan="atas" alasan={rejectNote} onAlasan={setRejectNote} onTolak={() => { void handleRejectConfirm(); }} sibuk={rejectSaving} />
  );
}
