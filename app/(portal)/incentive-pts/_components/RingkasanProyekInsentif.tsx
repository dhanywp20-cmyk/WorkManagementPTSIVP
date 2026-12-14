'use client';

import { MiniPieChart } from '@/components/shared';
import { bisaInput } from './aturan-halaman';
import { useKonteksInsentif } from './konteks-insentif';
import type { FilterBrand, FilterMode, FilterStatus, IrisanPie } from './filter-proyek';

function labelAktif(irisan: IrisanPie[], kunci: string | number | null): string | null {
  if (kunci == null || kunci === '') return null;
  return irisan.find(i => i.kunci === String(kunci))?.label ?? null;
}

function kunciDari(irisan: IrisanPie[], label: string): string | null {
  return irisan.find(i => i.label === label)?.kunci ?? null;
}

export function RingkasanProyekInsentif() {
  const k = useKonteksInsentif();
  const { currentUser } = k.sesi;
  const {
    pieProyek, filterBrand, filterMode, filterTahunProyek, filterStatus,
    setFilterBrand, setFilterMode, setFilterTahunProyek, setFilterStatus,
  } = k.proyek;
  const lihatStatus = bisaInput(currentUser);

  const klikBrand = (label: string) => {
    const kunci = kunciDari(pieProyek.brand, label) as FilterBrand | null;
    if (kunci) setFilterBrand(filterBrand === kunci ? '' : kunci);
  };
  const klikMode = (label: string) => {
    const kunci = kunciDari(pieProyek.mode, label) as FilterMode | null;
    if (kunci) setFilterMode(filterMode === kunci ? '' : kunci);
  };
  const klikTahun = (label: string) => {
    const tahun = Number(kunciDari(pieProyek.tahun, label));
    if (Number.isFinite(tahun) && tahun > 0) setFilterTahunProyek(filterTahunProyek === tahun ? null : tahun);
  };
  const klikStatus = (label: string) => {
    const kunci = kunciDari(pieProyek.status, label) as FilterStatus | null;
    if (kunci) setFilterStatus(filterStatus === kunci ? '' : kunci);
  };

  return (
    <div className={`mb-4 grid grid-cols-2 gap-1.5 sm:gap-4 ${lihatStatus ? 'md:grid-cols-4' : 'md:grid-cols-3'}`}>
      <MiniPieChart data={pieProyek.brand} title="Brand" icon="🏷️" centerLabel="Project"
        activeFilter={labelAktif(pieProyek.brand, filterBrand)} onSliceClick={klikBrand} />
      <MiniPieChart data={pieProyek.mode} title="Remote / Onsite" icon="🛠️" centerLabel="Project"
        activeFilter={labelAktif(pieProyek.mode, filterMode)} onSliceClick={klikMode} />
      <MiniPieChart data={pieProyek.tahun} title="Tahun Project" icon="📅" centerLabel="Project"
        activeFilter={labelAktif(pieProyek.tahun, filterTahunProyek)} onSliceClick={klikTahun} />
      {lihatStatus && (
        <MiniPieChart data={pieProyek.status} title="Status Insentif" icon="💰" centerLabel="Project"
          activeFilter={labelAktif(pieProyek.status, filterStatus)} onSliceClick={klikStatus} />
      )}
    </div>
  );
}
