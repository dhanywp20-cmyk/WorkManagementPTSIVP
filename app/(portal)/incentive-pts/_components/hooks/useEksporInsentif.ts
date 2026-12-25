'use client';

import { managerUtama } from '@/lib/notifikasi/penerima-admin';
import { IncentiveProjectRow, IncentiveTranche, IncentiveSplit, ambilSumberSupport, supportUntukProyek } from '../perhitungan';
import { type CurrentUser } from '../aturan-halaman';
import { type PilihanEkspor, cocokBrandEkspor, proyekUntukEkspor, LABEL_BRAND_EKSPOR } from '../ekspor/pilihan';
import { bolehLihatBrand } from '@/lib/incentive/nominal';

export interface EksporInsentifKonteks {
  allUsers: CurrentUser[];
  currentUser: CurrentUser | null;
  labelTahun: string;
  mySplitsInYear: IncentiveSplit[];
  notify: (type: "success" | "error", msg: string) => void;
  projects: IncentiveProjectRow[];
  setExporting: import("react").Dispatch<import("react").SetStateAction<boolean>>;
  setExportingSaya: import("react").Dispatch<import("react").SetStateAction<boolean>>;
  pilihanEkspor: PilihanEkspor;
  tahunAktif: number;
  trancheById: Map<string, IncentiveTranche & { project: IncentiveProjectRow; }>;
  tranches: (IncentiveTranche & { project: IncentiveProjectRow; })[];
}

export function useEksporInsentif(k: EksporInsentifKonteks) {
  const { allUsers, currentUser, labelTahun, mySplitsInYear, notify, projects, setExporting, setExportingSaya, pilihanEkspor, tahunAktif, trancheById, tranches } = k;
  const lingkupBrand = currentUser?.incentive_brand_scope;
  const calonEkspor = proyekUntukEkspor(projects, new Set(tranches.map(t => t.project_id)), pilihanEkspor, lingkupBrand);
  const siapkanDataExport = async () => {
    const mgr = await managerUtama();
    const managerUserId = (mgr?.id || '') as string;
    const managerName   = (mgr?.full_name || 'Manager') as string;
    const { data: sumberSupport } = await ambilSumberSupport();
    const supportsMap = new Map<string, { user_id: string; user_name: string }[]>();
    for (const p of projects) {
      supportsMap.set(p.project_name, supportUntukProyek(sumberSupport, p));
    }
    return { managerUserId, managerName, supportsMap };
  };

  const handleExportSummary = async () => {
    setExporting(true);
    try {
      const { managerUserId, managerName, supportsMap } = await siapkanDataExport();
      await (await import('../ekspor/summary-incentive')).exportSummaryIncentive({
        projects: calonEkspor, allUsers: allUsers as { id?: string; full_name?: string; jabatan?: string; atasan_id?: string | null }[],
        supportsMap, managerName, managerUserId, year: pilihanEkspor.tahun, brand: pilihanEkspor.brand,
      });
      const tanpaNominal = calonEkspor.filter(p => !(p.incentive_value || 0)).length;
      notify('success', `Export summary ${pilihanEkspor.tahun ?? 'semua tahun'} · ${LABEL_BRAND_EKSPOR[pilihanEkspor.brand]} berhasil! (${calonEkspor.length} project`
        + `${tanpaNominal ? `, ${tanpaNominal} belum ada nominal` : ''})`);
    } catch (err: unknown) { notify('error', 'Export gagal: ' + (err as Error).message); }
    setExporting(false);
  };

  const handleExportInsentifSaya = async () => {
    if (!currentUser) return;
    setExportingSaya(true);
    try {
      const projectById = new Map(projects.map(p => [p.id, p]));
      await (await import('../ekspor/insentif-saya')).exportInsentifSaya({
        splits: mySplitsInYear,
        trancheById,
        projectById,
        userName: currentUser.full_name || currentUser.username || 'Saya',
        keterangan: labelTahun,
      });
      notify('success', 'Export Insentif Saya berhasil.');
    } catch (err: unknown) { notify('error', 'Export gagal: ' + (err as Error).message); }
    setExportingSaya(false);
  };

  const handleExportBatch = async () => {
    setExporting(true);
    try {
      const { managerUserId, managerName, supportsMap } = await siapkanDataExport();
      const lolos = (p: IncentiveProjectRow) => bolehLihatBrand(lingkupBrand, p.brand) && cocokBrandEkspor(pilihanEkspor.brand, p.brand);
      const projectsBatch = projects.filter(p => lolos(p) && tranches.some(t => t.payment_year === tahunAktif && t.project_id === p.id));
      const idsBatch = projectsBatch.map(p => p.id);
      await (await import('../ekspor/summary-incentive')).exportSummaryIncentive({
        projects: projectsBatch, allUsers: allUsers as { id?: string; full_name?: string; jabatan?: string; atasan_id?: string | null }[],
        supportsMap, managerName, managerUserId, projectIds: idsBatch, batchYearLabel: tahunAktif, brand: pilihanEkspor.brand,
      });
      notify('success', `Export batch tahun bayar ${tahunAktif} · ${LABEL_BRAND_EKSPOR[pilihanEkspor.brand]} berhasil! (${projectsBatch.length} project)`);
    } catch (err: unknown) { notify('error', 'Export gagal: ' + (err as Error).message); }
    setExporting(false);
  };
  return { siapkanDataExport, handleExportSummary, handleExportInsentifSaya, handleExportBatch, calonEkspor };
}
