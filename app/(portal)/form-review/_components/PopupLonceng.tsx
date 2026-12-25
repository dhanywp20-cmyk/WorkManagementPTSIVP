'use client';

import type { Dispatch, SetStateAction } from 'react';
import { ReviewForm } from './shared';
import { DaftarReviewTertunda } from './PopupNotifikasiReview';

export interface PopupLoncengProps {
  isTeam: boolean;
  myActivePendingReviews: ReviewForm[];
  setDetailReview: Dispatch<SetStateAction<ReviewForm | null>>;
  setShowBellPopup: Dispatch<SetStateAction<boolean>>;
  showBellPopup: boolean;
}

export function PopupLonceng({ isTeam, myActivePendingReviews, setDetailReview, setShowBellPopup, showBellPopup }: PopupLoncengProps) {
  if (!showBellPopup) return null;
  return (
    <DaftarReviewTertunda reviews={myActivePendingReviews} isTeam={isTeam}
      judul={isTeam ? 'Review Belum Diisi Guest' : 'Review Aktif Anda'}
      keterangan={`${myActivePendingReviews.length} belum diisi`}
      kosong={isTeam ? 'Semua Guest sudah mengisi review' : 'Semua review sudah diisi'}
      onBuka={r => { setDetailReview(r); setShowBellPopup(false); }} onTutup={() => setShowBellPopup(false)} />
  );
}
