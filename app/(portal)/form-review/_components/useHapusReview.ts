'use client';

import { useState, type Dispatch, type SetStateAction } from 'react';
import { supabase } from '@/lib/supabase/klien';
import { logAudit } from '@/lib/audit/catat';
import { ReviewForm, GuestUser } from './shared';

export interface HapusReviewParams {
  notify: (type: 'success' | 'error', msg: string) => void;
  currentUser: GuestUser | null;
  setDetailReview: Dispatch<SetStateAction<ReviewForm | null>>;
  fetchReviewsQuiet: (user?: GuestUser | null) => Promise<void>;
}

export function useHapusReview({ notify, currentUser, setDetailReview, fetchReviewsQuiet }: HapusReviewParams) {
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<ReviewForm | null>(null);
  const [deleteConfirmText, setDeleteConfirmText] = useState('');

  const handleDelete = async () => {
    if (!deleteTarget) return;
    const { error } = await supabase.from('form_reviews').delete().eq('id', deleteTarget.id);
    if (error) { notify('error', 'Gagal menghapus.'); return; }
    notify('success', 'Review dihapus.');
    void logAudit({ user_id: currentUser?.id ?? '', user_name: currentUser?.username ?? '', action: 'delete', module: 'form-review', target_id: deleteTarget.id, target_name: deleteTarget.project_name });
    setDetailReview(null);
    setShowDeleteModal(false);
    setDeleteTarget(null);
    setDeleteConfirmText('');
    fetchReviewsQuiet();
  };

  const openDeleteModal = (r: ReviewForm) => {
    setDeleteTarget(r);
    setDeleteConfirmText('');
    setShowDeleteModal(true);
  };

  return {
    showDeleteModal, setShowDeleteModal, deleteTarget, setDeleteTarget, deleteConfirmText, setDeleteConfirmText,
    handleDelete, openDeleteModal,
  };
}
