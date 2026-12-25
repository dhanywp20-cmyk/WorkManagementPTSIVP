'use client';

import type { HasilPaginasi } from '@/components/ui/Paginasi';
import { createContext, useContext, type Dispatch, type SetStateAction } from 'react';
import { ReviewForm } from './shared';

export interface NilaiKonteksDaftarReview {
  nilai: {
    fetchError: string | null;
    filterCategory: "Demo Product" | "BAST" | "all";
    filterReviewCat: "Demo Product" | "BAST" | "all";
    filteredReviews: ReviewForm[];
    hal: HasilPaginasi<ReviewForm>;
    isAdmin: boolean;
    listLoading: boolean;
    reviews: ReviewForm[];
    searchHandler: string;
    searchProject: string;
    searchSalesName: string;
    selectMode: boolean;
    selectedIds: Set<string>;
    switchTab: "Demo Product" | "BAST";
    tableReviews: ReviewForm[];
  };
  ubah: {
    setDetailReview: Dispatch<SetStateAction<ReviewForm | null>>;
    setFetchError: Dispatch<SetStateAction<string | null>>;
    setFilterCategory: Dispatch<SetStateAction<"Demo Product" | "BAST" | "all">>;
    setFilterReviewCat: Dispatch<SetStateAction<"Demo Product" | "BAST" | "all">>;
    setSearchHandler: Dispatch<SetStateAction<string>>;
    setSearchProject: Dispatch<SetStateAction<string>>;
    setSearchSalesName: Dispatch<SetStateAction<string>>;
  };
  aksi: {
    bolehEditReview: (r: ReviewForm) => boolean;
    fetchReviews: () => Promise<void>;
    openDeleteModal: (r: ReviewForm) => void;
    openEdit: (r: ReviewForm) => void;
    toggleSelectAll: () => void;
    toggleSelectId: (id: string) => void;
  };
}

export const KonteksDaftarReview = createContext<NilaiKonteksDaftarReview | null>(null);

export function useKonteksDaftarReview(): NilaiKonteksDaftarReview {
  const k = useContext(KonteksDaftarReview);
  if (!k) throw new Error('useKonteksDaftarReview harus di dalam <KonteksDaftarReview.Provider>');
  return k;
}
