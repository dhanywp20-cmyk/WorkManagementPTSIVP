'use client';

import { useState, useEffect, useRef } from "react";
import { BARIS_PER_HALAMAN } from '@/components';
import { isPimpinan } from "@/lib/pengguna/pimpinan";
import { clearSession, getSession } from "@/lib/auth/sesi";
import { hasFullAccess } from "@/lib/pengguna/wewenang";
import {
  User, Ticket, OverdueSetting, getDeadline as getDeadlineShared, isTicketOverdue as isTicketOverdueShared,
  getOverdueSetting as getOverdueSettingShared, getWarrantyInfo as getWarrantyInfoShared,
  bolehUpdateTicket as bolehUpdateTicketShared, TAHUN_TERBARU,
} from '../shared';
import { getJakartaDateString } from '../tiket-baru/form-awal-tiket';
import { usePengaturanOverdue } from './usePengaturanOverdue';
import { tiketNotifikasiSaya, useTiketMenunggu } from '../data/tiket-saya';
import { type ConfirmState } from "@/components";
import { useApproveTicket } from './useApproveTicket';
import { useTugaskanSupervisor } from './useTugaskanSupervisor';
import { useEditAdminTicket } from './useEditAdminTicket';
import { useSelesaiTicket } from './useSelesaiTicket';
import { useTambahAktivitas } from './useTambahAktivitas';
import { useServicesTicket } from './useServicesTicket';
import { useBuatTicket } from './useBuatTicket';
import { useAkunTicketing } from './useAkunTicketing';
import { useHapusTicket } from './useHapusTicket';
import { useTolakBukaUlang } from './useTolakBukaUlang';
import { useDataTicket } from './useDataTicket';
import { useTautanTicket } from './useTautanTicket';
import { useDaftarTicket } from './useDaftarTicket';
import { useAksiMassalTicket } from './useAksiMassalTicket';
import { useBukaTicket } from './useBukaTicket';
import { useEfekLiveTicketing } from './useEfekLiveTicketing';
import { useLogPenuhTerpilih } from './useLogPenuhTerpilih';

export function useTicketing() {
  const ticketListRef = useRef<HTMLDivElement>(null);
  const [toast, setToast] = useState<{ type: 'success' | 'error'; msg: string } | null>(null);
  const notify = (type: 'success' | 'error', msg: string) => { setToast({ type, msg }); setTimeout(() => setToast(null), 4000); };
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [loginTime, setLoginTime] = useState<number | null>(null);
  const isManagerPTS = hasFullAccess(currentUser);

  const [selectedTicket, setSelectedTicket] = useState<Ticket | null>(null);
  const filterYearRef = useRef(TAHUN_TERBARU);
  const {
    tickets, setTickets, ticketsRef, teamMembers, users, loading, ticketsLoading, fetchError, setFetchError,
    projectReminders, fetchProjectReminders, fetchData,
  } = useDataTicket({ currentUser, filterYearRef, selectedTicket, setSelectedTicket });
  const [overdueSettings, setOverdueSettings] = useState<OverdueSetting[]>([]);
  const [showOverdueSetting, setShowOverdueSetting] = useState(false);
  const [showReopenModal, setShowReopenModal] = useState(false);
  const [reopenTargetTicket, setReopenTargetTicket] = useState<Ticket | null>(null);
  const [reopenAssignee, setReopenAssignee] = useState("");
  const [reopenNotes, setReopenNotes] = useState("");
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deleteTargetTicket, setDeleteTargetTicket] = useState<Ticket | null>(null);
  const [deleteConfirmText, setDeleteConfirmText] = useState("");
  const [overdueTargetTicket, setOverdueTargetTicket] = useState<Ticket | null>(null);
  const [overdueForm, setOverdueForm] = useState({ due_hours: "48" });
  const [showReminderSchedule, setShowReminderSchedule] = useState(false);
  const [approvalTicket, setApprovalTicket] = useState<Ticket | null>(null);
  const [approvalAssignee, setApprovalAssignee] = useState("");
  const [approvalAssignees, setApprovalAssignees] = useState<Record<string, string>>({});
  const [showAccountSettings, setShowAccountSettings] = useState(false);
  const selectedIdRef = useRef<string | null>(null); selectedIdRef.current = selectedTicket?.id ?? null;
  const [showTicketDetailPopup, setShowTicketDetailPopup] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [showLoadingPopup, setShowLoadingPopup] = useState(false);
  const [loadingMessage, setLoadingMessage] = useState("");
  const [selectedHandlerTeam, setSelectedHandlerTeam] = useState<"PTS" | "Services">("PTS");

  const [showNotifications, setShowNotifications] = useState(false);
  const [notifications, setNotifications] = useState<Ticket[]>([]);
  const [showNotificationPopup, setShowNotificationPopup] = useState(false);
  const [confirmState, setConfirmState] = useState<ConfirmState | null>(null);
  const ITEMS_PER_PAGE: typeof BARIS_PER_HALAMAN = BARIS_PER_HALAMAN;

  const checkSessionTimeout = () => {
    if (!getSession()) {
      clearSession();
      const target = window.top !== window ? window.top : window;
      if (target) target.location.href = "/dashboard";
    }
  };

  const getDeadline = (ticket: Ticket) => getDeadlineShared(ticket, overdueSettings);
  const isTicketOverdue = (ticket: Ticket) => isTicketOverdueShared(ticket, overdueSettings);
  const getOverdueSetting = (ticketId: string) => getOverdueSettingShared(ticketId, overdueSettings);

  const { fetchOverdueSettings, saveOverdueSetting, deleteOverdueSetting } = usePengaturanOverdue({ currentUser, getOverdueSetting, notify, overdueForm,
    overdueTargetTicket, setOverdueForm, setOverdueSettings, setOverdueTargetTicket, setShowOverdueSetting });

  const getNotifications = () => tiketNotifikasiSaya(currentUser, teamMembers, tickets, isTicketOverdue);

  const { createTicket, showNewTicket, setShowNewTicket, newTicket, setNewTicket } = useBuatTicket({
    currentUser, fetchData, getJakartaDateString, isManagerPTS, notify, setLoadingMessage, setShowLoadingPopup,
    setUploading, teamMembers, users,
  });


  const getWarrantyInfo = (projectName: string) => getWarrantyInfoShared(projectName, projectReminders);

  const selesaikanSatuApproval = (ticketId: string) => {
    setApprovalAssignees(prev => {
      const sisa = { ...prev };
      delete sisa[ticketId];
      return sisa;
    });
    setApprovalTicket(null);
    setApprovalAssignee("");
    const masihAdaLain = pendingApprovalTickets.some(t => t.id !== ticketId);
    if (!masihAdaLain) setShowApprovalModal(false);
  };

  const { jalankanApproveTicket, approvingId } = useApproveTicket({
    approvalAssignee, approvalAssignees, approvalTicket, currentUser, fetchData, notify, selesaikanSatuApproval,
    setUploading, teamMembers, users,
  });

  const { currentUserTeamType, pendingApprovalTickets, pendingServicesApprovalTickets } = useTiketMenunggu({ currentUser, isManagerPTS, teamMembers, tickets });

  const {
    muatLogPenuh, denganLogPenuh, bukaDetailTicket, bukaRingkasanAktivitas, bukaApprovalUntukTicket,
    bukaReopenTicket, bukaDeleteTicket, bukaOverdueSetting, showApprovalModal, setShowApprovalModal,
    showActivitySummary, setShowActivitySummary, summaryTicket, setSummaryTicket,
  } = useBukaTicket({
    fetchProjectReminders, getOverdueSetting, pendingApprovalTickets, setApprovalAssignee, setApprovalAssignees,
    setApprovalTicket, setDeleteConfirmText, setDeleteTargetTicket, setOverdueForm, setOverdueTargetTicket,
    setReopenAssignee, setReopenNotes, setReopenTargetTicket, setSelectedTicket, setShowDeleteModal,
    setShowOverdueSetting, setShowReopenModal, setShowTicketDetailPopup,
  });

  const { handleSupervisorAssignTicket, supAssignTicket, setSupAssignTicket, supAssignTo, setSupAssignTo, supAssignSaving } = useTugaskanSupervisor({ currentUser, fetchData, notify, teamMembers });

  const {
    bukaAdminEdit, simpanAdminEdit, adminEditTicket, setAdminEditTicket, adminEditForm, setAdminEditForm,
    adminRerouteTo, setAdminRerouteTo, adminEditSaving,
  } = useEditAdminTicket({ currentUser, fetchData, notify, teamMembers });

  const { deleteTicket } = useHapusTicket({
    currentUser, deleteTargetTicket, fetchData, fetchOverdueSettings, getOverdueSetting, notify, setDeleteConfirmText,
    setDeleteTargetTicket, setLoadingMessage, setShowDeleteModal, setShowLoadingPopup, setUploading,
  });

  const { kabarkanTicketSelesai, tutupJadwalTicket } = useSelesaiTicket({ currentUser, notify });

  const {
    rejectTicket, confirmReject, reopenTicket, reopenServicesTicket, reopenServicesTarget, setReopenServicesTarget,
    reopeningServices, showRejectModal, setShowRejectModal, rejectTargetTicket, setRejectTargetTicket, rejectReason,
    setRejectReason,
  } = useTolakBukaUlang({
    currentUser, currentUserTeamType, fetchData, notify, reopenAssignee, reopenNotes, reopenTargetTicket,
    setLoadingMessage, setReopenAssignee, setReopenNotes, setReopenTargetTicket, setSelectedTicket,
    setShowLoadingPopup, setShowReopenModal, setShowTicketDetailPopup, setUploading, teamMembers, tutupJadwalTicket,
    users,
  });

  const { addActivity, showUpdateForm, setShowUpdateForm, newActivity, setNewActivity } = useTambahAktivitas({
    currentUser, fetchData, fetchOverdueSettings, getOverdueSetting, kabarkanTicketSelesai, notify, selectedTicket,
    setLoadingMessage, setSelectedTicket, setShowLoadingPopup, setTickets, setUploading, teamMembers,
    tutupJadwalTicket,
  });

  const {
    createUser, updatePassword, selectedUserForPassword, setSelectedUserForPassword, newUser, setNewUser,
    changePassword, setChangePassword,
  } = useAkunTicketing({ fetchData, notify, users });

  const {
    filteredTickets, totalPages, paginatedTickets, stats, salesDivisionStats, productStats, availableYears,
    teamPTSMembers, supervisorMembers, handlerFilter, setHandlerFilter, salesDivisionFilter, setSalesDivisionFilter,
    productFilter, setProductFilter, searchProduct, setSearchProduct, searchProject, setSearchProject,
    searchSalesName, setSearchSalesName, filterYear, setFilterYear, filterStatus, setFilterStatus, currentPage,
    setCurrentPage,
  } = useDaftarTicket({ ITEMS_PER_PAGE, currentUser, currentUserTeamType, isTicketOverdue, overdueSettings, teamMembers, tickets });

  const {
    toggleSelectId, toggleSelectAll, jalankanEksporExcel, jalankanCetakTicket, jalankanBulkDelete, selectedIds,
    setSelectedIds, bulkDeleting, selectMode, setSelectMode, bulkConfirm, setBulkConfirm,
  } = useAksiMassalTicket({
    currentUserTeamType, denganLogPenuh, filteredTickets, isTicketOverdue, muatLogPenuh, notify, setTickets, stats,
    tickets,
  });

  useTautanTicket({
    currentUser, notify, setSearchProject, setSelectedTicket, setShowNewTicket, setShowTicketDetailPopup, tickets, ticketsLoading,
  });

  useEffect(() => {
    const user = getSession();
    if (!user) {
      const target = window.top !== window ? window.top : window;
      if (target) target.location.href = '/dashboard';
      return;
    }
    setCurrentUser(user as any);
    setLoginTime(Date.now());
    fetchData(user as any);
  }, []);

  useEffect(() => {
    if (currentUser && teamMembers.length > 0) {
      const member = teamMembers.find((m) => m.username === currentUser.username);
      const isServices = member?.team_type === "Team Services";
      if (member) setNewActivity((prev) => ({ ...prev, handler_name: member.name, new_status: isServices ? "Pending" : prev.new_status }));
      else setNewActivity((prev) => ({ ...prev, handler_name: currentUser.full_name }));
    }
  }, [currentUser, teamMembers]);

  useEffect(() => {
    if (currentUser && tickets.length > 0 && currentUser?.role !== "guest") {
      const notifs = getNotifications();
      setNotifications(notifs);
      if (showTicketDetailPopup) { setShowNotificationPopup(false); return; }
      if (notifs.length > 0 && !showNotificationPopup) setShowNotificationPopup(true);
    }
  }, [tickets, currentUser, showTicketDetailPopup]);

  useEffect(() => {
    const interval = setInterval(() => checkSessionTimeout(), 60000);
    return () => clearInterval(interval);
  }, [loginTime]);

  useEffect(() => {
    if (currentUser) fetchOverdueSettings();
  }, [currentUser]);

  useEffect(() => { filterYearRef.current = filterYear; }, [filterYear]);

  useEffect(() => { if (currentUser) fetchData(); }, [currentUser]);
  useEffect(() => {
    if (currentUser) fetchData(currentUser, true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filterYear]);

  useEfekLiveTicketing({ currentUser, fetchData, overdueSettings, setSelectedTicket, setTickets, tickets, ticketsRef, selectedIdRef });
  useLogPenuhTerpilih(selectedTicket?.id ?? null, setSelectedTicket);

  const canCreateTicket = !isPimpinan(currentUser);
  const bolehUpdateTicket = (t: Ticket): boolean => bolehUpdateTicketShared(t, currentUser);
  const canAccessAccountSettings = currentUser?.role === "admin" || currentUser?.role === "superadmin";
  const canApproveAssign = canAccessAccountSettings || isManagerPTS;
  const canManageTickets = canApproveAssign;

  const {
    approveServicesTicket,
    rejectServicesTicket,
    showServicesApprovalModal,
    setShowServicesApprovalModal,
  } = useServicesTicket({ currentUser, fetchData, notify, setConfirmState, setLoadingMessage, setShowLoadingPopup, setUploading, users });
  return {
    loading, currentUser, currentUserTeamType, teamMembers, users, bolehUpdateTicket, canApproveAssign, canManageTickets,
    fetchData, fetchError, filteredTickets, getOverdueSetting, getWarrantyInfo, isTicketOverdue, paginatedTickets, setFetchError,
    ticketListRef, tickets, ticketsLoading, uploading, productStats, salesDivisionStats, stats, availableYears,
    filterStatus, filterYear, handlerFilter, productFilter, salesDivisionFilter, searchProduct, searchProject, searchSalesName,
    selectedHandlerTeam, setFilterStatus, setFilterYear, setHandlerFilter, setProductFilter, setSalesDivisionFilter, setSearchProduct, setSearchProject,
    setSearchSalesName, setSelectedHandlerTeam, ITEMS_PER_PAGE, currentPage, setCurrentPage, totalPages, bulkDeleting, selectMode,
    selectedIds, setBulkConfirm, setSelectMode, setSelectedIds, toggleSelectAll, toggleSelectId, bukaApprovalUntukTicket, bukaDeleteTicket,
    bukaDetailTicket, bukaOverdueSetting, bukaReopenTicket, bukaRingkasanAktivitas, jalankanCetakTicket, jalankanEksporExcel, confirmState, setConfirmState,
    toast, showLoadingPopup, loadingMessage, canCreateTicket, fetchProjectReminders, notifications, pendingApprovalTickets, pendingServicesApprovalTickets,
    setApprovalAssignees, setNewTicket, setShowAccountSettings, setShowApprovalModal, setShowNewTicket, setShowNotifications, setShowReminderSchedule, setShowServicesApprovalModal,
    showNewTicket, showNotifications, bulkConfirm, jalankanBulkDelete, setSelectedTicket, setShowNotificationPopup, setShowTicketDetailPopup, showNotificationPopup,
    showTicketDetailPopup, selectedTicket, showUpdateForm, setShowUpdateForm, bukaAdminEdit, getDeadline, setSupAssignTicket, setSupAssignTo,
    setReopenTargetTicket, setReopenAssignee, setReopenNotes, setShowReopenModal, setReopenServicesTarget, newActivity, setNewActivity, addActivity,
    showApprovalModal, projectReminders, approvalAssignees, teamPTSMembers, supervisorMembers, approvingId, jalankanApproveTicket, rejectTicket,
    setApprovalTicket, setApprovalAssignee, showServicesApprovalModal, approveServicesTicket, rejectServicesTicket, showReminderSchedule, showAccountSettings, canAccessAccountSettings,
    newUser, setNewUser, createUser, selectedUserForPassword, setSelectedUserForPassword, changePassword, setChangePassword, updatePassword,
    adminEditTicket, adminRerouteTo, setAdminRerouteTo, adminEditSaving, adminEditForm, setAdminEditForm, simpanAdminEdit, setAdminEditTicket,
    supAssignTicket, supAssignTo, supAssignSaving, handleSupervisorAssignTicket, newTicket, createTicket, showOverdueSetting, overdueTargetTicket,
    overdueForm, setOverdueForm, saveOverdueSetting, setShowOverdueSetting, setOverdueTargetTicket, deleteOverdueSetting, showReopenModal, reopenTargetTicket,
    reopenAssignee, reopenNotes, reopenTicket, reopenServicesTarget, reopeningServices, reopenServicesTicket, showActivitySummary, summaryTicket,
    setShowActivitySummary, setSummaryTicket, showRejectModal, rejectTargetTicket, rejectReason, setRejectReason, confirmReject, setShowRejectModal,
    setRejectTargetTicket, showDeleteModal, deleteTargetTicket, deleteConfirmText, setDeleteConfirmText, deleteTicket, setShowDeleteModal, setDeleteTargetTicket,
  };
}
