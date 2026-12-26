'use client';

import React, { useMemo, useState } from 'react';
import type { KPIData } from '@/lib/kpi/dasbor';
import { susunPekanTim, type AnggotaPekan } from '@/lib/kpi/pekan-tim';
import { Kartu } from './Kartu';
import { PapanPekan } from './PapanPekan';
import { PilihMinggu } from './PilihMinggu';

export function KartuPekanTim({ d, hemat, kpi, anggota, hariIni, onBuka, openUrl }: {
  d: number; hemat?: boolean; kpi: KPIData | null; anggota: AnggotaPekan[]; hariIni: string; onBuka: () => void; openUrl: (url: string, title: string) => void;
}) {
  const [geser, setGeser] = useState(0);
  const pekan = useMemo(() => susunPekanTim(kpi?.deret, anggota, hariIni, geser), [kpi, anggota, hariIni, geser]);
  return (
    <Kartu judul="Jadwal tim" d={d} kelas="bd-kartu-pekan" onBuka={onBuka}
      sisi={<PilihMinggu geser={geser} mulai={pekan.hari[0]} akhir={pekan.hari[6]} onGeser={setGeser} />}>
      <PapanPekan pekan={pekan} hemat={hemat} hariIni={hariIni} onBuka={(id, proyek) => openUrl(`/reminder-schedule?open=${id}`, proyek)} />
    </Kartu>
  );
}
