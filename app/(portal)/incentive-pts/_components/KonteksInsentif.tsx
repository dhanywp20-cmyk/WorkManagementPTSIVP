'use client';

import type { FilterProyek } from './proyek/filter-proyek';
import type { HasilPaginasi } from '@/components/ui/Paginasi';
import { createContext, useContext, type Dispatch, type SetStateAction } from 'react';
import { IncentiveProjectRow, IncentiveTranche, IncentiveSplit, LateTicketLink, type KandidatGabung, type SkemaInsentif } from './perhitungan';
import { type CurrentUser, type TabKey } from './aturan-halaman';
import { type TingkatAkses } from '@/lib/incentive/akses';
import { type PilihanEkspor } from './ekspor/pilihan';

export interface NilaiKonteksInsentif {
  sesi: {
    allUsers: CurrentUser[];
    currentUser: CurrentUser | null;
    loading: boolean;
    notify: (type: "success" | "error", msg: string) => void;
    tab: TabKey;
    tahunAktif: number;
    thCls: "px-3 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider border border-gray-200";
  };
  izin: {
    bolehHapus: boolean;
  };
  saya: {
    exportingSaya: boolean;
    handleExportInsentifSaya: () => Promise<void>;
    myPaidInsentif: number;
    myPendingInsentif: number;
    myProjectCount: number;
    mySplitsInYear: IncentiveSplit[];
    myTotalInsentif: number;
  };
  proyek: {
    bastYearsProjects: number[];
    brandEditFor: string | null;
    filterProyek: FilterProyek;
    setFilterProyek: Dispatch<SetStateAction<FilterProyek>>;
    labelTahun: string;
    pieProyek: ReturnType<typeof import('./proyek/filter-proyek').ringkasanPie>;
    filteredProjects: IncentiveProjectRow[];
    hal: HasilPaginasi<IncentiveProjectRow>;
    kandidatBulkGenerate: () => IncentiveProjectRow[];
    kandidatGabung: KandidatGabung[];
    pilihHapus: Set<string>;
    searchProject: string;
    setBrandEditFor: Dispatch<SetStateAction<string | null>>;
    setBulkGenerateConfirm: Dispatch<SetStateAction<IncentiveProjectRow[] | null>>;
    setKonfirmGabung: Dispatch<SetStateAction<KandidatGabung | null>>;
    setPilihHapus: Dispatch<SetStateAction<Set<string>>>;
    setSearchProject: Dispatch<SetStateAction<string>>;
    togglePilih: (id: string) => void;
  };
  tahapan: {
    allSplits: IncentiveSplit[];
    filteredTranches: (IncentiveTranche & { project: IncentiveProjectRow; })[];
    konfirmasiMarkPaid: (trancheId: string, projectName: string, trancheNumber: number) => void;
    lateTickets: LateTicketLink[];
    markingPaid: string | null;
    muatUlangLampiran: () => Promise<void>;
    setBatalBatch: Dispatch<SetStateAction<number | null>>;
    setBatchConfirm: Dispatch<SetStateAction<boolean>>;
    setBatchYear: Dispatch<SetStateAction<number>>;
    setFilterYear: Dispatch<SetStateAction<number>>;
    setKetikBatalBatch: Dispatch<SetStateAction<string>>;
    skema: SkemaInsentif | null;
    totalPool: number;
    tranches: (IncentiveTranche & { project: IncentiveProjectRow; })[];
    uniqueYears: number[];
  };
  akses: {
    cariUser: string;
    handleSetAkses: (userId: string, nilai: TingkatAkses) => Promise<void>;
    handleSetBrandScope: (userId: string, scope: string | null) => Promise<void>;
    setCariUser: Dispatch<SetStateAction<string>>;
    muatUlang: () => Promise<void>;
  };
  ekspor: {
    exporting: boolean;
    handleExportBatch: () => Promise<void>;
    handleExportSummary: () => Promise<void>;
    calonEkspor: IncentiveProjectRow[];
    pilihanEkspor: PilihanEkspor;
    setPilihanEkspor: Dispatch<SetStateAction<PilihanEkspor>>;
  };
  aksi: {
    handleSetProjectBrand: (projectId: string, brand: "MVI" | "IVP" | "BOTH") => Promise<void>;
    mintaKonfirmasiHapus: (target: IncentiveProjectRow[]) => Promise<void>;
    openProjectDetail: (p: IncentiveProjectRow) => Promise<void>;
    setGenerateProject: Dispatch<SetStateAction<IncentiveProjectRow | null>>;
    setHapusTahapan: Dispatch<SetStateAction<IncentiveProjectRow | null>>;
    setKetikHapusTahapan: Dispatch<SetStateAction<string>>;
    setNominalBast: Dispatch<SetStateAction<string>>;
    setNominalProject: Dispatch<SetStateAction<IncentiveProjectRow | null>>;
    setNominalValue: Dispatch<SetStateAction<string>>;
    setShowGenerateModal: Dispatch<SetStateAction<boolean>>;
  };
}

export const KonteksInsentif = createContext<NilaiKonteksInsentif | null>(null);

export function useKonteksInsentif(): NilaiKonteksInsentif {
  const k = useContext(KonteksInsentif);
  if (!k) throw new Error('useKonteksInsentif harus di dalam <KonteksInsentif.Provider>');
  return k;
}
