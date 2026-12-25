'use client';

import { useState } from 'react';
import { ReviewForm } from './shared';

export interface PilihReviewParams {
  filteredReviews: ReviewForm[];
}

export function usePilihReview({ filteredReviews }: PilihReviewParams) {
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [bulkDeleting, setBulkDeleting] = useState(false);
  const [selectMode, setSelectMode] = useState(false);
  const [bulkConfirm, setBulkConfirm] = useState(false);

  const toggleSelectId = (id: string) => setSelectedIds(prev => {
    const n = new Set(prev); n.has(id) ? n.delete(id) : n.add(id); return n;
  });
  const toggleSelectAll = () => setSelectedIds(
    prev => prev.size === filteredReviews.length ? new Set() : new Set(filteredReviews.map(r => r.id))
  );

  return {
    selectedIds, setSelectedIds, bulkDeleting, setBulkDeleting, selectMode, setSelectMode, bulkConfirm,
    setBulkConfirm, toggleSelectId, toggleSelectAll,
  };
}
