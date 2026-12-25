'use client';

import { createContext, useContext, type JSX, type Dispatch, type SetStateAction } from 'react';
import { Material, Question, FolderNode, DialogState } from '../shared';

export interface NilaiKonteksBankSoal {
  nilai: {
    currentFolderNode: FolderNode | null;
    editQ: Question | null;
    expandedBatches: Set<string>;
    filteredQuestions: Question[];
    generatePanelJSX: JSX.Element;
    kolomUrutanAda: boolean;
    menyimpanUrutan: string | null;
    questions: Question[];
    search: string;
    selectedMat: string;
    selectedSubFolder: string | null;
    showGenerate: boolean;
    subFolders: string[];
    urutanDraf: Record<string, string[]>;
    viewMaterials: Material[];
  };
  ubah: {
    setDialog: Dispatch<SetStateAction<DialogState>>;
    setEditQ: Dispatch<SetStateAction<Question | null>>;
    setExpandedBatches: Dispatch<SetStateAction<Set<string>>>;
    setRenameFolder: Dispatch<SetStateAction<{ oldName: string; newName: string; } | null>>;
    setSelectedMat: Dispatch<SetStateAction<string>>;
    setSelectedSubFolder: Dispatch<SetStateAction<string | null>>;
  };
  aksi: {
    buangDraf: (kunci: string) => void;
    bukaTambahDiGrup: (materialId: string, batchKey: string) => void;
    geserSoal: (kunci: string, grup: Question[], idx: number, arah: -1 | 1) => void;
    handleDelete: (id: string) => void;
    handleDeleteMatGroup: (matId: string, matName: string) => void;
    handleSaveEdit: () => Promise<void>;
    load: () => Promise<void>;
    simpanUrutan: (kunci: string, susunan: Question[]) => Promise<void>;
    susunanTampil: (kunci: string, grup: Question[]) => Question[];
  };
}

export const KonteksBankSoal = createContext<NilaiKonteksBankSoal | null>(null);

export function useKonteksBankSoal(): NilaiKonteksBankSoal {
  const k = useContext(KonteksBankSoal);
  if (!k) throw new Error('useKonteksBankSoal harus di dalam <KonteksBankSoal.Provider>');
  return k;
}
