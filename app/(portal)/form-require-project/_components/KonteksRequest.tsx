'use client';

import type { HasilPaginasi } from '@/components/ui/Paginasi';
import type { DataScreen, TautanScreen } from './alat/screen-connection-request';
import type { KategoriLampiran } from './shared';
import { createContext, useContext, type JSX, type Dispatch, type SetStateAction, type RefObject } from 'react';
import type { User, ProjectRequest, ProjectMessage, ProjectAttachment } from './shared';
import type { TautanDesain3D, IzinRuang } from './alat/desain-3d-request';
import type { DataSld, TautanSld } from './alat/sld-request';

export interface NilaiKonteksRequest {
  sesi: {
    currentUser: User;
    isIVPGuest: boolean;
    isNonIVPGuest: boolean;
    isPTS: boolean;
    isTeamPTS: boolean;
    pimpinan: boolean;
  };
  izin: {
    bisaKelolaRequest: boolean;
    bolehEditRequest: (req: ProjectRequest) => boolean;
    bolehRerouteRequest: (r: ProjectRequest) => boolean;
    canInternalApproveProject: (req: ProjectRequest) => boolean;
  };
  bantu: {
    displayFileName: (fileName: string) => string;
    formatDate: (dt: string) => string;
    formatDueDate: (dt: string) => string;
    formatFileSize: (bytes: number) => string;
    getCCLabel: (req: ProjectRequest) => string;
    getFileRoomIdx: (fileName: string) => number;
    notify: (type: "success" | "error" | "info", msg: string) => void;
    getDueStatus: (due: string | undefined, status: string) => { type: string; label: string; days: number; } | null;
  };
  daftar: {
    fetchRequests: () => Promise<void>;
    filteredRequests: ProjectRequest[];
    hal: HasilPaginasi<ProjectRequest>;
    handleOpenDetail: (req: ProjectRequest) => Promise<void>;
    loading: boolean;
    ptsMembersList: string[];
    renderRequestActions: (req: ProjectRequest) => JSX.Element;
    requests: ProjectRequest[];
    setShowNewFormModal: Dispatch<SetStateAction<boolean>>;
    stats: { total: number; pending: number; approved: number; in_progress: number; completed: number; rejected: number; };
    unreadMsgMap: Record<string, number>;
  };
  ringkasan: {
    assignedPieData: { label: string; value: number; color: string; }[];
    divisionPieData: { label: string; value: number; color: string; }[];
    kebutuhanPieData: { label: string; value: number; color: string; }[];
    productPieData: { label: string; value: number; color: string; }[];
    statusPieData: { label: string; value: number; color: string; }[];
  };
  filter: {
    availableYears: string[];
    filterDivision: string;
    filterHandler: string;
    filterKebutuhan: string;
    filterMonth: string;
    filterStatus: string;
    filterYear: string;
    searchQuery: string;
    searchSales: string;
    setFilterDivision: Dispatch<SetStateAction<string>>;
    setFilterHandler: Dispatch<SetStateAction<string>>;
    setFilterKebutuhan: Dispatch<SetStateAction<string>>;
    setFilterMonth: Dispatch<SetStateAction<string>>;
    setFilterStatus: Dispatch<SetStateAction<string>>;
    setFilterYear: Dispatch<SetStateAction<string>>;
    setSearchQuery: Dispatch<SetStateAction<string>>;
    setSearchSales: Dispatch<SetStateAction<string>>;
  };
  pilih: {
    bulkDeleting: boolean;
    selectMode: boolean;
    selectedIds: Set<string>;
    setBulkConfirm: Dispatch<SetStateAction<boolean>>;
    setSelectMode: Dispatch<SetStateAction<boolean>>;
    setSelectedIds: Dispatch<SetStateAction<Set<string>>>;
    toggleSelectAll: () => void;
    toggleSelectId: (id: string) => void;
  };
  detail: {
    detailDueStatus: { type: string; label: string; days: number; } | null;
    detailIsPending: boolean;
    detailMobileTab: "info" | "chat";
    detailRoomAssignName: string | undefined;
    detailRoomIdx: number;
    detailRoomStatus: "pending" | "approved" | "in_progress" | "completed" | "rejected" | undefined;
    detailSc: { label: string; color: string; bg: string; border: string; } | null;
    handleCloseDetail: () => void;
    selectedRequest: ProjectRequest | null;
    setDetailMobileTab: Dispatch<SetStateAction<"info" | "chat">>;
    setDetailRoomIdx: Dispatch<SetStateAction<number>>;
    setSelectedRequest: Dispatch<SetStateAction<ProjectRequest | null>>;
    showDetailModal: boolean;
  };
  lampiran: {
    activeAttachTab: "all" | KategoriLampiran;
    attachments: ProjectAttachment[];
    boqFileRef: RefObject<HTMLInputElement | null>;
    desain3d: { tautan: TautanDesain3D[]; izin: IzinRuang[]; galat?: string; } | null;
    desain3dTools: TautanDesain3D[];
    design3dFileRef: RefObject<HTMLInputElement | null>;
    downloadingPackage: boolean;
    fileInputRef: RefObject<HTMLInputElement | null>;
    handleCategoryUpload: (file: File, category: KategoriLampiran) => Promise<void>;
    handleDeleteAttachment: (att: ProjectAttachment) => void;
    handleFileUpload: (file: File) => Promise<void>;
    mintaPilih3D: number;
    muatDesain3D: (id: string) => Promise<void>;
    setActiveAttachTab: Dispatch<SetStateAction<"all" | KategoriLampiran>>;
    setDownloadingPackage: Dispatch<SetStateAction<boolean>>;
    setMintaPilih3D: Dispatch<SetStateAction<number>>;
    setShowUploadChoice: Dispatch<SetStateAction<boolean>>;
    showUploadChoice: boolean;
    sldFileRef: RefObject<HTMLInputElement | null>;
    sld: DataSld | null;
    sldTools: TautanSld[];
    mintaPilihSld: number;
    setMintaPilihSld: Dispatch<SetStateAction<number>>;
    muatSld: (id: string) => Promise<void>;
    screenFileRef: RefObject<HTMLInputElement | null>;
    screen: DataScreen | null;
    screenTools: TautanScreen[];
    mintaPilihScreen: number;
    setMintaPilihScreen: Dispatch<SetStateAction<number>>;
    muatScreen: (id: string) => Promise<void>;
    uploadingCategory: KategoriLampiran | null;
    uploadingFile: boolean;
  };
  pesan: {
    chatFileRef: RefObject<HTMLInputElement | null>;
    chatRoomFilter: string;
    handleSendMessage: () => Promise<void>;
    messages: ProjectMessage[];
    messagesEndRef: RefObject<HTMLDivElement | null>;
    msgText: string;
    sendingMsg: boolean;
    setChatRoomFilter: Dispatch<SetStateAction<string>>;
    setMsgText: Dispatch<SetStateAction<string>>;
  };
  aksi: {
    handleOpenEditForm: () => void;
    handleReject: (req: ProjectRequest) => void;
    handleResubmit: (req: ProjectRequest) => Promise<void>;
    handleStatusUpdate: (req: ProjectRequest, newStatus: string, roomIdx?: number) => Promise<void>;
    setAssignModal: Dispatch<SetStateAction<{ open: boolean; req: ProjectRequest | null; roomIdx: number; }>>;
    setDeleteConfirmText: Dispatch<SetStateAction<string>>;
    setDeleteModal: Dispatch<SetStateAction<{ open: boolean; req: ProjectRequest | null; }>>;
    setInternalApproveTarget: Dispatch<SetStateAction<ProjectRequest | null>>;
    setRerouteTarget: Dispatch<SetStateAction<ProjectRequest | null>>;
    setRerouteTo: Dispatch<SetStateAction<string>>;
    setSelectedNewStatus: Dispatch<SetStateAction<string>>;
    setStatusUpdateModal: Dispatch<SetStateAction<{ open: boolean; req: ProjectRequest | null; roomIdx: number; }>>;
  };
}

export const KonteksRequest = createContext<NilaiKonteksRequest | null>(null);

export function useKonteksRequest(): NilaiKonteksRequest {
  const k = useContext(KonteksRequest);
  if (!k) throw new Error('useKonteksRequest harus di dalam <KonteksRequest.Provider>');
  return k;
}
