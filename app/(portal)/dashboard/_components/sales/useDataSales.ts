'use client';

import { useEffect, useState } from 'react';
import { gabungDataSales, type DataSales } from '@/lib/sales/data';
import { useSegarBerkala } from '@/lib/umum/useSegarBerkala';
import type { User } from '../shared';
import { useTungguData } from '../beranda/kesiapan';
import { ambilDataSales, lupakanDataSales } from './data-sales';

const pemakai = new Set<() => void>();

export function useDataSales(user: User): { data: DataSales | null; muatUlang: () => void } {
  const [data, setData] = useState<DataSales | null>(null);
  const [ulang, setUlang] = useState(0);
  const { putaran } = useSegarBerkala();
  useEffect(() => {
    const segarkan = () => setUlang(n => n + 1);
    pemakai.add(segarkan);
    return () => { pemakai.delete(segarkan); };
  }, []);
  useEffect(() => {
    let hidup = true;
    ambilDataSales(user).then(baru => { if (hidup) setData(lama => gabungDataSales(lama, baru)); });
    return () => { hidup = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user.id, putaran, ulang]);
  useTungguData(data === null);
  return { data, muatUlang: () => { lupakanDataSales(user); pemakai.forEach(segarkan => segarkan()); } };
}
