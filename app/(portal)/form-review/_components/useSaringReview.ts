'use client';

import { useState } from 'react';
import { cocokPilihan } from '@/lib/kuis/pilihan-ganda';
import { usePaginasi } from '@/components';
import { ReviewForm } from './shared';

export interface SaringReviewParams {
  reviews: ReviewForm[];
}

export function useSaringReview({ reviews }: SaringReviewParams) {
  const [filterCategory, setFilterCategory] = useState<'all' | 'Demo Product' | 'BAST'>('all');
  const [searchProject, setSearchProject] = useState('');
  const [searchHandler, setSearchHandler] = useState('');
  const [searchSalesName, setSearchSalesName] = useState('');
  const [filterReviewCat, setFilterReviewCat] = useState<'all' | 'Demo Product' | 'BAST'>('all');
  const [handlerFilter, setHandlerFilter] = useState<string | null>(null);
  const [productFilterChart, setProductFilterChart] = useState<string | null>(null);
  const [salesDivisionFilter, setSalesDivisionFilter] = useState<string | null>(null);

  const [switchTab, setSwitchTab] = useState<'Demo Product' | 'BAST'>('Demo Product');

  const filteredReviews = reviews.filter(r => {
    if (filterReviewCat !== 'all' && r.review_category !== filterReviewCat) return false;
    if (!cocokPilihan(handlerFilter, r.assign_name, '')) return false;
    if (!cocokPilihan(salesDivisionFilter, r.sales_division, '')) return false;
    if (productFilterChart) {
      const prod = r.review_category === 'Demo Product' ? r.product_demo : r.product_bast;
      if (!cocokPilihan(productFilterChart, prod, '')) return false;
    }
    if (searchProject && !r.project_name?.toLowerCase().includes(searchProject.toLowerCase()) &&
        !r.address?.toLowerCase().includes(searchProject.toLowerCase())) return false;
    if (searchHandler && !r.assign_name?.toLowerCase().includes(searchHandler.toLowerCase())) return false;
    if (searchSalesName && !r.sales_name?.toLowerCase().includes(searchSalesName.toLowerCase())) return false;
    return true;
  });

  const demoReviews = filteredReviews.filter(r => r.review_category === 'Demo Product');
  const bastReviews = filteredReviews.filter(r => r.review_category === 'BAST');
  const tableReviews = switchTab === 'Demo Product' ? demoReviews : bastReviews;

  const hal = usePaginasi(tableReviews);

  return {
    filterCategory, setFilterCategory, searchProject, setSearchProject, searchHandler, setSearchHandler,
    searchSalesName, setSearchSalesName, filterReviewCat, setFilterReviewCat, handlerFilter, setHandlerFilter,
    productFilterChart, setProductFilterChart, salesDivisionFilter, setSalesDivisionFilter, switchTab, setSwitchTab,
    filteredReviews, tableReviews, hal,
  };
}
