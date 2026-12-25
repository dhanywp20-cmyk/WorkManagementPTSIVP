'use client';

import { createContext, useContext, type Dispatch, type SetStateAction } from 'react';
import { InitialFormType } from '../form-baru/NewFormModal';
import { User, RoomDetail, BrandPicMapping } from '../shared';

export interface NilaiKonteksFormBaru {
  nilai: {
    boqFormFile: File | null;
    boqRoomMap: Record<string, File | null>;
    brandPicMappings: BrandPicMapping[];
    currentUser: User;
    dueDateForm: string;
    form: InitialFormType;
    initialForm: InitialFormType;
    myIsInternalSales: boolean;
    role: string;
    roomPhotoMap: Record<string, File[]>;
    rooms: RoomDetail[];
    salesGuestUsers: { id: string; full_name: string; username: string; sales_division?: string; is_internal_sales?: boolean; }[];
    showNewFormModal: boolean;
    submitting: boolean;
    surveyPhotos: File[];
    surveyPhotosPreviews: string[];
  };
  ubah: {
    setBoqFormFile: Dispatch<SetStateAction<File | null>>;
    setBoqRoomMap: Dispatch<SetStateAction<Record<string, File | null>>>;
    setDueDateForm: Dispatch<SetStateAction<string>>;
    setForm: Dispatch<SetStateAction<InitialFormType>>;
    setRoomPhotoMap: Dispatch<SetStateAction<Record<string, File[]>>>;
    setRooms: Dispatch<SetStateAction<RoomDetail[]>>;
    setShowNewFormModal: Dispatch<SetStateAction<boolean>>;
    setSurveyPhotos: Dispatch<SetStateAction<File[]>>;
    setSurveyPhotosPreviews: Dispatch<SetStateAction<string[]>>;
  };
  aksi: {
    handleSubmitForm: () => Promise<void>;
  };
}

export const KonteksFormBaru = createContext<NilaiKonteksFormBaru | null>(null);

export function useKonteksFormBaru(): NilaiKonteksFormBaru {
  const k = useContext(KonteksFormBaru);
  if (!k) throw new Error('useKonteksFormBaru harus di dalam <KonteksFormBaru.Provider>');
  return k;
}
