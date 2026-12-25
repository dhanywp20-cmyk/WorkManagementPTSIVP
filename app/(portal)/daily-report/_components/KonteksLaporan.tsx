'use client';

import type { HasilPaginasi } from '@/components/ui/Paginasi';
import { createContext, useContext, type Dispatch, type SetStateAction } from 'react';
import { type DailyReport } from './shared';
import { type FlatRow } from './BantuHalaman';
import { type TeamUser } from '@/lib/jadwal/tampilan';
import type { Ekspor } from '@/lib/dokumen/ekspor-tabel';

export interface NilaiKonteksLaporan {
  sesi: {
    judulKelompokPTS: string;
    lihatSemua: boolean;
    pimpinan: boolean;
    teamUsers: TeamUser[];
  };
  izin: {
    bolehHapus: (row: any) => boolean;
  };
  data: {
    belumLaporHariIni: TeamUser[];
    dataEkspor: () => Ekspor<FlatRow>;
    filteredRows: FlatRow[];
    hal: HasilPaginasi<FlatRow>;
    liveLoading: boolean;
    loadLiveData: () => Promise<void>;
    loadReports: () => Promise<void>;
    reports: DailyReport[];
  };
  ringkasan: {
    catPieData: { label: string; value: number; color: string; }[];
    divisionPieData: { label: string; value: number; color: string; }[];
    handlerPieData: { label: string; value: number; color: string; }[];
    productPieData: { label: string; value: number; color: string; }[];
    stats: { total: number; pending: number; selesai: number; hariIni: number; fromTicket: number; fromReminder: number; fromManual: number; };
  };
  filter: {
    filterCategory: string[];
    filterDate: string;
    filterDivision: string[];
    filterHandler: string[];
    filterProduct: string[];
    filterSource: string;
    filterStatus: string;
    filterUser: string;
    searchProject: string;
    setFilterCategory: Dispatch<SetStateAction<string[]>>;
    setFilterDate: Dispatch<SetStateAction<string>>;
    setFilterDivision: Dispatch<SetStateAction<string[]>>;
    setFilterHandler: Dispatch<SetStateAction<string[]>>;
    setFilterProduct: Dispatch<SetStateAction<string[]>>;
    setFilterSource: Dispatch<SetStateAction<string>>;
    setFilterStatus: Dispatch<SetStateAction<string>>;
    setFilterUser: Dispatch<SetStateAction<string>>;
    setSearchProject: Dispatch<SetStateAction<string>>;
  };
  aksi: {
    mintaHapus: (row: any) => void;
    openEditForm: (report: DailyReport) => Promise<void>;
    setModalRow: Dispatch<any>;
  };
}

export const KonteksLaporan = createContext<NilaiKonteksLaporan | null>(null);

export function useKonteksLaporan(): NilaiKonteksLaporan {
  const k = useContext(KonteksLaporan);
  if (!k) throw new Error('useKonteksLaporan harus di dalam <KonteksLaporan.Provider>');
  return k;
}
