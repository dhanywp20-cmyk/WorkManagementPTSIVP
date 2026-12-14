'use client';

import { MiniPieChart } from '@/components/shared';
import { bisaInput } from './aturan-halaman';
import { useKonteksInsentif } from './konteks-insentif';
import type { FilterProyek, IrisanPie } from './filter-proyek';

function labelTerpilih(irisan: IrisanPie[], kunci: readonly (string | number)[]): string[] {
  const set = new Set(kunci.map(String));
  return irisan.filter(i => set.has(i.kunci)).map(i => i.label);
}

function tukar<T>(daftar: readonly T[], nilai: T): T[] {
  return daftar.includes(nilai) ? daftar.filter(x => x !== nilai) : [...daftar, nilai];
}

export function RingkasanProyekInsentif() {
  const k = useKonteksInsentif();
  const { currentUser } = k.sesi;
  const { pieProyek, filterProyek, setFilterProyek } = k.proyek;
  const lihatStatus = bisaInput(currentUser);

  const klik = (dimensi: keyof FilterProyek, irisan: IrisanPie[]) => (label: string) => {
    const kunci = irisan.find(i => i.label === label)?.kunci;
    if (!kunci) return;
    if (dimensi === 'tahun') {
      const tahun = Number(kunci);
      if (!Number.isFinite(tahun)) return;
      setFilterProyek(f => ({ ...f, tahun: tukar(f.tahun, tahun) }));
      return;
    }
    setFilterProyek(f => ({ ...f, [dimensi]: tukar(f[dimensi] as string[], kunci) }));
  };

  return (
    <div className={`mb-4 grid grid-cols-2 gap-1.5 sm:gap-4 ${lihatStatus ? 'md:grid-cols-4' : 'md:grid-cols-3'}`}>
      <MiniPieChart data={pieProyek.brand} title="Brand" icon="🏷️" centerLabel="Project"
        activeFilter={labelTerpilih(pieProyek.brand, filterProyek.brand)} onSliceClick={klik('brand', pieProyek.brand)} />
      <MiniPieChart data={pieProyek.mode} title="Remote / Onsite" icon="🛠️" centerLabel="Project"
        activeFilter={labelTerpilih(pieProyek.mode, filterProyek.mode)} onSliceClick={klik('mode', pieProyek.mode)} />
      <MiniPieChart data={pieProyek.tahun} title="Tahun Project" icon="📅" centerLabel="Project"
        activeFilter={labelTerpilih(pieProyek.tahun, filterProyek.tahun)} onSliceClick={klik('tahun', pieProyek.tahun)} />
      {lihatStatus && (
        <MiniPieChart data={pieProyek.status} title="Status Insentif" icon="💰" centerLabel="Project"
          activeFilter={labelTerpilih(pieProyek.status, filterProyek.status)} onSliceClick={klik('status', pieProyek.status)} />
      )}
    </div>
  );
}
