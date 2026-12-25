'use client';

import { usePaginasi } from '@/components';
import { bisaInput, bolehLihatBrand, type CurrentUser } from '../aturan-halaman';
import {
  OrgUser, IncentiveProjectRow, resolveUserId, tanggalAcuanProyek, findUpline, IncentiveTranche, IncentiveSplit,
} from '../perhitungan';
import {
  type StatusInsentif, statusInsentif, lolosFilter, ringkasanPie, labelTahunFilter, tahunProyek, type FilterProyek,
} from '../proyek/filter-proyek';

export interface RingkasanInsentifParams {
  currentUser: CurrentUser | null;
  allUsers: CurrentUser[];
  allSplits: IncentiveSplit[];
  supportMap: Map<string, Set<string>>;
  tranches: (IncentiveTranche & { project: IncentiveProjectRow; })[];
  projects: IncentiveProjectRow[];
  searchProject: string;
  filterProyek: FilterProyek;
  filterYear: number;
}

export function useRingkasanInsentif({
  currentUser, allUsers, allSplits, supportMap, tranches, projects, searchProject, filterProyek, filterYear,
}: RingkasanInsentifParams) {
  const canSeeAll = bisaInput(currentUser);
  const orgListAll = allUsers as unknown as OrgUser[];
  const mySplitProjectIds = new Set(allSplits.map(s => s.project_id));
  const userInProject = (p: IncentiveProjectRow): boolean => {
    if (!currentUser) return false;
    if (mySplitProjectIds.has(p.id)) return true;
    const uid = currentUser.id;
    const uname = (currentUser.username || '').toLowerCase();
    const ufull = (currentUser.full_name || '').toLowerCase();
    if (uid && p.pic_id && p.pic_id === uid) return true;
    if (uname && (p.assigned_to || '').toLowerCase() === uname) return true;
    if (ufull && (p.assign_name || '').toLowerCase() === ufull) return true;
    const sup = supportMap.get(p.project_name);
    if (sup && ((uname && sup.has(uname)) || (ufull && sup.has(ufull)))) return true;
    const picId = resolveUserId((p.pic_id || p.assigned_to) as string, p.assign_name, orgListAll);
    const tglAcuan = tanggalAcuanProyek(p);
    if (uid && findUpline(picId, 'Supervisor', orgListAll, tglAcuan)?.id === uid) return true;
    if (uid && findUpline(picId, 'Manager', orgListAll, tglAcuan)?.id === uid) return true;
    return false;
  };
  const tahapanPerProyek = new Map<string, { status: string }[]>();
  for (const t of tranches) tahapanPerProyek.set(t.project_id, [...(tahapanPerProyek.get(t.project_id) ?? []), t]);
  const statusCache = new Map<string, StatusInsentif>();
  const statusDari = (p: IncentiveProjectRow): StatusInsentif => {
    let s = statusCache.get(p.id);
    if (!s) { s = statusInsentif(p, tahapanPerProyek.get(p.id) ?? []); statusCache.set(p.id, s); }
    return s;
  };
  const proyekDasar = projects.filter(p =>
    (!searchProject || p.project_name.toLowerCase().includes(searchProject.toLowerCase()) || (p.assign_name || '').toLowerCase().includes(searchProject.toLowerCase()))
  ).filter(p => canSeeAll || userInProject(p))
    .filter(p => bolehLihatBrand(currentUser?.incentive_brand_scope, p.brand));
  const filteredProjects = proyekDasar.filter(p => lolosFilter(p, filterProyek, statusDari(p)));
  const pieProyek = ringkasanPie(proyekDasar, filterProyek, statusDari);
  const labelTahun = labelTahunFilter(filterProyek.tahun);
  const tahunProyekById = new Map(projects.map(p => [p.id, tahunProyek(p)]));
  const bastYearsProjects = [...new Set(
    projects.filter(p => p.bast_date).map(p => new Date(p.bast_date as string).getFullYear()),
  )].sort((a, b) => b - a);

  const trancheById = new Map(tranches.map(t => [t.id, t]));
  const mySplitsInYear = currentUser
    ? allSplits.filter(s => {
        if (s.user_id !== currentUser.id) return false;
        if (!filterProyek.tahun.length) return true;
        return filterProyek.tahun.includes(tahunProyekById.get(s.project_id) ?? -1);
      })
    : [];
  const myTotalInsentif = mySplitsInYear.reduce((sum, s) => sum + (s.amount || 0), 0);
  const myPaidInsentif = mySplitsInYear
    .filter(s => trancheById.get(s.tranche_id || '')?.status === 'paid')
    .reduce((sum, s) => sum + (s.amount || 0), 0);
  const myPendingInsentif = myTotalInsentif - myPaidInsentif;
  const myProjectCount = new Set(mySplitsInYear.map(s => s.project_id)).size;
  const hal = usePaginasi(filteredProjects);

  const uniqueYears = [...new Set(tranches.map(t => t.payment_year))].sort();
  const tahunAktif = uniqueYears.includes(filterYear)
    ? filterYear
    : (uniqueYears[0] ?? filterYear);
  const filteredTranches = tranches.filter(t => t.payment_year === tahunAktif);
  const totalPool = projects.filter(p => (p.incentive_value || 0) > 0).reduce((s, p) => s + (p.incentive_value || 0), 0);
  const pendingNominal = projects.filter(p => !(p.incentive_value || 0)).length;
  const pendingTranche = tranches.filter(t => t.status === 'pending').length;

  return {
    filteredProjects, pieProyek, labelTahun, bastYearsProjects, trancheById, mySplitsInYear, myTotalInsentif,
    myPaidInsentif, myPendingInsentif, myProjectCount, hal, uniqueYears, tahunAktif, filteredTranches, totalPool,
    pendingNominal, pendingTranche,
  };
}
