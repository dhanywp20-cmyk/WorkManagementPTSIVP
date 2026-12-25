'use client';

import type { IrisPie } from '@/app/(portal)/reminder-schedule/_components/daftar/olah-data';
import { createContext, useContext, type Dispatch, type SetStateAction, type RefObject } from 'react';
import { Status, Reminder, TeamUser, GuestUser } from './shared';

export interface NilaiKonteksJadwal {
  sesi: {
    currentUser: TeamUser | null;
    isAdmin: boolean;
    isGuest: boolean;
    isManager: boolean;
  };
  izin: {
    bolehEditReminder: (r: Reminder) => boolean;
    canApproveAssign: boolean;
    canInternalApprove: (r: Reminder) => boolean;
    isMyReviewStage: (r: Reminder) => boolean;
  };
  data: {
    fetchError: string | null;
    fetchReminders: () => Promise<void>;
    filteredReminders: Reminder[];
    groupedReminders: Reminder[][];
    guestUsers: GuestUser[];
    listLoading: boolean;
    reminders: Reminder[];
    setFetchError: Dispatch<SetStateAction<string | null>>;
  };
  ringkasan: {
    doneCount: number;
    pendingCount: number;
    productPieData: IrisPie[];
    projectPieData: IrisPie[];
    salesPieData: IrisPie[];
    teamPtsPieData: IrisPie[];
    todayCount: number;
    totalCount: number;
  };
  filter: {
    availableYears: string[];
    filterCategory: string;
    filterStatus: Status | "all";
    filterYear: string;
    productFilter: string | null;
    searchDivisionSales: string;
    searchProduct: string;
    searchProject: string;
    searchSales: string;
    searchTeamHandler: string;
    selectedCalDay: string | null;
    setFilterCategory: Dispatch<SetStateAction<string>>;
    setFilterStatus: Dispatch<SetStateAction<Status | "all">>;
    setFilterYear: Dispatch<SetStateAction<string>>;
    setProductFilter: Dispatch<SetStateAction<string | null>>;
    setSearchDivisionSales: Dispatch<SetStateAction<string>>;
    setSearchProduct: Dispatch<SetStateAction<string>>;
    setSearchProject: Dispatch<SetStateAction<string>>;
    setSearchSales: Dispatch<SetStateAction<string>>;
    setSearchTeamHandler: Dispatch<SetStateAction<string>>;
    setSelectedCalDay: Dispatch<SetStateAction<string | null>>;
  };
  tampilan: {
    calOnlyDay: string | null;
    calendarMonth: Date;
    setCalOnlyDay: Dispatch<SetStateAction<string | null>>;
    setCalendarMonth: Dispatch<SetStateAction<Date>>;
    view: "list" | "form";
  };
  pilih: {
    bulkDeleting: boolean;
    selectMode: boolean;
    selectedIds: Set<string>;
    setBulkConfirm: Dispatch<SetStateAction<boolean>>;
    setSelectMode: Dispatch<SetStateAction<boolean>>;
    setSelectedIds: Dispatch<SetStateAction<Set<string>>>;
    toggleSelectAll: () => void;
  };
  aksi: {
    handleAdminReject: (r: Reminder) => void;
    handleExportExcel: () => void;
    handleInternalReject: (r: Reminder) => void;
    openDeleteModal: (r: Reminder) => void;
    openSupervisorAssign: (r: Reminder, group: Reminder[]) => void;
    setApproveAssignTo: Dispatch<SetStateAction<string>>;
    setApproveBatchSiblings: Dispatch<SetStateAction<Reminder[]>>;
    setApproveDate: Dispatch<SetStateAction<string>>;
    setApproveTarget: Dispatch<SetStateAction<Reminder | null>>;
    setApproveTime: Dispatch<SetStateAction<string>>;
    setDetailReminder: Dispatch<SetStateAction<Reminder | null>>;
    setInternalApproveTarget: Dispatch<SetStateAction<Reminder | null>>;
    setRescheduleTarget: Dispatch<SetStateAction<Reminder | null>>;
    syncKeIncentive: (r: Reminder) => Promise<void>;
    syncing: string | null;
    handleResendFormReview: (r: Reminder) => Promise<void>;
    handleSendWA: (r: Reminder) => Promise<void>;
    openEdit: (r: Reminder) => void;
    resendingFormReview: boolean;
    sendingWA: string | null;
  };
  detail: {
    bastDate: string;
    bukaEditDetailPelaksanaan: (r: Reminder) => void;
    controllerBrand: "cue" | "extron" | "wyrestorm" | null;
    displayType: "led" | "lcd" | "mix" | null;
    handleConfirmStatusUpdate: () => Promise<void>;
    handleModeConfirm: () => Promise<void>;
    installerDaerah: string;
    installerName: string;
    installerUserId: string | null;
    modeEditSaja: boolean;
    modePenyelesaian: "onsite" | "remote" | null;
    pendingStatus: Status | null;
    daftarCabang: { id: string; full_name: string; pts_daerah: string | null; }[];
    requiresControllerAuto: boolean;
    requiresMiddleware: boolean;
    savingMode: boolean;
    setBastDate: Dispatch<SetStateAction<string>>;
    setControllerBrand: Dispatch<SetStateAction<"cue" | "extron" | "wyrestorm" | null>>;
    setDisplayType: Dispatch<SetStateAction<"led" | "lcd" | "mix" | null>>;
    setInstallerDaerah: Dispatch<SetStateAction<string>>;
    setInstallerName: Dispatch<SetStateAction<string>>;
    setInstallerUserId: Dispatch<SetStateAction<string | null>>;
    setModeEditSaja: Dispatch<SetStateAction<boolean>>;
    setModePenyelesaian: Dispatch<SetStateAction<"onsite" | "remote" | null>>;
    setPendingPhotoUrl: Dispatch<SetStateAction<string | undefined>>;
    setPendingStatus: (v: Status | null) => void;
    setRequiresControllerAuto: Dispatch<SetStateAction<boolean>>;
    setRequiresMiddleware: Dispatch<SetStateAction<boolean>>;
    setShowModeModal: (v: boolean) => void;
    setShowRiwayat: Dispatch<SetStateAction<boolean>>;
    setStatusPhoto: Dispatch<SetStateAction<File | null>>;
    setStatusPhotoPreview: Dispatch<SetStateAction<string | null>>;
    showModeModal: boolean;
    showRiwayat: boolean;
    statusPhoto: File | null;
    statusPhotoPreview: string | null;
    statusPhotoRef: RefObject<HTMLInputElement | null>;
    updatingStatus: boolean;
  };
}

export const KonteksJadwal = createContext<NilaiKonteksJadwal | null>(null);

export function useKonteksJadwal(): NilaiKonteksJadwal {
  const k = useContext(KonteksJadwal);
  if (!k) throw new Error('useKonteksJadwal dipakai di luar <KonteksJadwal.Provider> (reminder-schedule/page.tsx).');
  return k;
}
