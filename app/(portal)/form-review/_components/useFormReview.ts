'use client';

import { useState, useEffect, useRef } from 'react';
import { useSearchParams } from 'next/navigation';
import { supabase } from '@/lib/supabase/klien';
import { isPimpinan } from '@/lib/pengguna/pimpinan';
import { clearSession, getSession } from '@/lib/auth/sesi';
import { hasFullAccess } from '@/lib/pengguna/wewenang';
import { ReviewForm, GuestUser } from './shared';
import { type ConfirmState } from '@/components';
import { hitungPieReview } from './hitung-pie-review';
import { useSaringReview } from './useSaringReview';
import { usePilihReview } from './usePilihReview';
import { useIsiReview } from './useIsiReview';
import { useHapusReview } from './useHapusReview';

export function useFormReview() {
  const searchParams = useSearchParams();

  const [currentUser, setCurrentUser] = useState<GuestUser | null>(null);
  const [dashLoading, ] = useState(false);
  const [appReady, setAppReady] = useState(false);
  const [loadingBar, setLoadingBar] = useState(0);
  const [loadingMessage, setLoadingMessage] = useState('Memuat Form Review Demo & BAST…');

  const [reviews, setReviews] = useState<ReviewForm[]>([]);
  const [listLoading, setListLoading] = useState(false);
  const [fetchError, setFetchError] = useState<string|null>(null);

  const [showNotificationPopup, setShowNotificationPopup] = useState(false);
  const [showBellPopup, setShowBellPopup] = useState(false);
  const [myPendingReviews, setMyPendingReviews] = useState<ReviewForm[]>([]);
  const [confirmState, setConfirmState] = useState<ConfirmState | null>(null);

  const [detailReview, setDetailReview] = useState<ReviewForm | null>(null);

  const [toast, setToast] = useState<{ type: 'success' | 'error'; msg: string } | null>(null);

  const notify = (type: 'success' | 'error', msg: string) => {
    setToast({ type, msg });
    setTimeout(() => setToast(null), 3500);
  };

  const isAdmin = hasFullAccess(currentUser);
  const isTeam = currentUser?.role === 'team';

  const bolehEditReview = (r: ReviewForm): boolean =>
    !isPimpinan(currentUser) && (isAdmin
    || (!!currentUser?.username && r.guest_username === currentUser.username)
    || (!!currentUser?.full_name && r.sales_name === currentUser.full_name)
    || (!!currentUser?.username && r.assigned_to === currentUser.username));

  useEffect(() => {
    const user = getSession<GuestUser>();
    if (!user) {
      const target = window.top !== window ? window.top : window;
      if (target) target.location.href = '/dashboard';
      return;
    }
    setCurrentUser(user);

    if (user?.role === 'guest') setLoadingMessage('Memuat form review Anda…');
    else if (user?.role === 'team') setLoadingMessage('Memuat jadwal review tim…');
    else if (user?.role === 'admin') setLoadingMessage('Memuat semua data review…');
    else setLoadingMessage('Memuat Form Review Demo & BAST…');

    setLoadingBar(20);
    const t1 = setTimeout(() => setLoadingBar(60), 200);
    const t2 = setTimeout(() => setLoadingBar(85), 500);

    fetchReviewsQuiet(user).then(() => {
      setLoadingBar(100);
      setTimeout(() => { setLoadingBar(0); setAppReady(true); }, 300);
    });

    const ch = supabase.channel('form-reviews-rt')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'form_reviews' }, () => {
        const u = getSession<GuestUser>() ?? user;
        fetchReviewsQuiet(u);
      })
      .subscribe();

    return () => { supabase.removeChannel(ch); clearTimeout(t1); clearTimeout(t2); };
  }, []);

  useEffect(() => {
    const check = () => {
      if (!getSession()) {
        clearSession();
        const target = window.top !== window ? window.top : window;
        if (target) target.location.href = '/dashboard';
      }
    };
    check();
    const interval = setInterval(check, 60000);
    return () => clearInterval(interval);
  }, []);

  const sudahBukaDariNotif = useRef(false);
  useEffect(() => {
    if (sudahBukaDariNotif.current) return;
    const openId = searchParams.get('open');
    if (!openId || reviews.length === 0) return;
    const target = reviews.find(r => r.id === openId);
    if (target) {
      sudahBukaDariNotif.current = true;
      setDetailReview(target);
    }
  }, [searchParams, reviews]);

  const fetchReviewsQuiet = async (user?: GuestUser | null) => {
    let activeUser: GuestUser | null = user ?? currentUser;
    if (!activeUser) activeUser = getSession<GuestUser>();

    const kolomReview = 'id,reminder_id,project_name,address,sales_name,sales_division,assign_name,\
assigned_to,reminder_category,review_category,product_demo,grade_product_knowledge,catatan_grade_product_knowledge,product_bast,\
grade_training_customer,catatan_grade_training_customer,grade_product_knowledge_bast,catatan_grade_product_knowledge_bast,foto_dokumentasi_url,guest_username,created_at,\
updated_at';
    let query = supabase.from('form_reviews').select(kolomReview).order('created_at', { ascending: false }).limit(500);

    if (activeUser?.role === 'guest' && !isPimpinan(activeUser)) {
      query = query.or(
        `guest_username.eq.${activeUser.username},sales_name.eq.${activeUser.full_name}`
      );
    }
    else if (activeUser?.role === 'team' && !hasFullAccess(activeUser)) {
      query = query.eq('assigned_to', activeUser.username);
    }

    const { data, error } = await query;
    if (error) { setFetchError(error.message); return; }
    if (data) {
      setReviews(data as ReviewForm[]);

      if (activeUser?.role === 'guest' && !isPimpinan(activeUser)) {
        const pending = (data as ReviewForm[]).filter(r => !r.grade_product_knowledge && !r.grade_product_knowledge_bast);
        setMyPendingReviews(pending);
        if (pending.length > 0) setTimeout(() => setShowNotificationPopup(true), 800);
      }

      if (activeUser?.role === 'team') {
        const pendingByGuest = (data as ReviewForm[]).filter(r =>
          !r.grade_product_knowledge && !r.grade_product_knowledge_bast
        );
        setMyPendingReviews(pendingByGuest);
        if (pendingByGuest.length > 0) setTimeout(() => setShowNotificationPopup(true), 800);
      }
    }
  };

  const fetchReviews = async () => {
    setListLoading(true);
    setLoadingBar(30);
    setTimeout(() => setLoadingBar(70), 200);
    await fetchReviewsQuiet();
    setLoadingBar(100);
    setTimeout(() => { setLoadingBar(0); setListLoading(false); }, 300);
  };

  const {
    saving, editingReview, setEditingReview, showFormModal, setShowFormModal, emptyReviewForm, reviewFormData,
    setReviewFormData, setFotoFile, fotoPreview, setFotoPreview, fotoRef, rfd, handleSaveReview, openEdit,
  } = useIsiReview({ notify, currentUser, fetchReviewsQuiet, setDetailReview });

  const {
    showDeleteModal, setShowDeleteModal, deleteTarget, setDeleteTarget, deleteConfirmText, setDeleteConfirmText,
    handleDelete, openDeleteModal,
  } = useHapusReview({ notify, currentUser, setDetailReview, fetchReviewsQuiet });

  const {
    filterCategory, setFilterCategory, searchProject, setSearchProject, searchHandler, setSearchHandler,
    searchSalesName, setSearchSalesName, filterReviewCat, setFilterReviewCat, handlerFilter, setHandlerFilter,
    productFilterChart, setProductFilterChart, salesDivisionFilter, setSalesDivisionFilter, switchTab, setSwitchTab,
    filteredReviews, tableReviews, hal,
  } = useSaringReview({ reviews });
  const {
    selectedIds, setSelectedIds, bulkDeleting, setBulkDeleting, selectMode, setSelectMode, bulkConfirm,
    setBulkConfirm, toggleSelectId, toggleSelectAll,
  } = usePilihReview({ filteredReviews });

  const totalDemo = reviews.filter(r => r.review_category === 'Demo Product').length;

  const { categoryPieData, salesDivisionPieData, handlerPieData, productPieData } = hitungPieReview(reviews);

  const myActivePendingReviews = reviews.filter(r =>
    currentUser && (
      (currentUser.role === 'guest' && !isPimpinan(currentUser) && (
        r.guest_username === currentUser.username ||
        r.sales_name === currentUser.full_name
      )) ||
      (currentUser.role === 'team' && r.assigned_to === currentUser.username)
    ) &&
    !r.grade_product_knowledge && !r.grade_product_knowledge_bast
  );

  const inputCls = "w-full rounded-xl px-4 py-3 text-sm outline-hidden transition-all text-slate-800 placeholder-slate-400 focus:ring-2 focus:ring-violet-500/40" as const;
  const inputStyle = { background: 'rgba(255,255,255,0.95)', border: '1px solid rgba(0,0,0,0.12)' };
  return {
    appReady, loadingMessage, dashLoading, confirmState, setConfirmState, toast, deleteConfirmText, deleteTarget,
    handleDelete, setDeleteConfirmText, setDeleteTarget, setShowDeleteModal, showDeleteModal, editingReview, emptyReviewForm, fotoPreview,
    fotoRef, handleSaveReview, inputCls, inputStyle, reviewFormData, rfd, saving, setEditingReview,
    setFotoFile, setFotoPreview, setReviewFormData, setShowFormModal, showFormModal, bolehEditReview, detailReview, isAdmin,
    openDeleteModal, openEdit, setDetailReview, isTeam, myPendingReviews, setShowNotificationPopup, showNotificationPopup, myActivePendingReviews,
    setShowBellPopup, showBellPopup, loadingBar, reviews, setFilterReviewCat, setHandlerFilter, setProductFilterChart, filterReviewCat,
    handlerFilter, productFilterChart, totalDemo, categoryPieData, salesDivisionPieData, salesDivisionFilter, setSalesDivisionFilter, handlerPieData,
    productPieData, tableReviews, setSwitchTab, switchTab, setSelectMode, setSelectedIds, selectMode, fetchReviews,
    listLoading, searchProject, setSearchProject, searchSalesName, setSearchSalesName, searchHandler, setSearchHandler, selectedIds,
    setBulkConfirm, bulkDeleting, fetchError, filterCategory, filteredReviews, hal, setFetchError, setFilterCategory,
    toggleSelectAll, toggleSelectId, bulkConfirm, setBulkDeleting, setReviews, currentUser, notify,
  };
}
