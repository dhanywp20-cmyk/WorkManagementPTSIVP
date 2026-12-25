import { type RingkasanProject, normalisasiNamaProject } from '@/lib/proyek/ringkasan';
import type { AktivitasTipe } from './tampilan';
import { useState, useCallback, useMemo, useEffect } from 'react';
import { usePaginasi } from '@/components';

export type FilterStatus = 'semua' | RingkasanProject['status'];

export type FilterTipe = 'semua' | AktivitasTipe;

export const STATUS_AWAL: FilterStatus = 'active';

export const KOLOM_JUMLAH: Record<AktivitasTipe, keyof RingkasanProject> = {
  schedule: 'schedule_count', ticket: 'ticket_count', design: 'design_count', review: 'review_count',
};

export interface SaringProjectParams {
  daftar: RingkasanProject[];
}

export function useSaringProject({ daftar }: SaringProjectParams) {
  const [cari, setCari] = useState('');
  const [filterStatus, setFilterStatus] = useState<FilterStatus>(STATUS_AWAL);
  const [filterTipe, setFilterTipe] = useState<FilterTipe>('semua');

  const cocokCari = useCallback((p: RingkasanProject) => {
    const k = normalisasiNamaProject(cari);
    return !k || [p.name, p.code, p.customer, p.location, p.sales_name].some(v => normalisasiNamaProject(v ?? '').includes(k));
  }, [cari]);

  const statistik = useMemo(() => {
    const aktif = daftar.filter(p => (filterStatus === 'semua' || p.status === filterStatus) && cocokCari(p));
    const total = (k: keyof RingkasanProject) => aktif.reduce((n, p) => n + (p[k] as number), 0);
    return {
      project: aktif.length,
      schedule: total('schedule_count'), ticket: total('ticket_count'),
      design: total('design_count'), review: total('review_count'),
    };
  }, [daftar, filterStatus, cocokCari]);

  const tersaring = useMemo(() => daftar.filter(p => {
    if (filterStatus !== 'semua' && p.status !== filterStatus) return false;
    if (filterTipe !== 'semua' && !(p[KOLOM_JUMLAH[filterTipe]] as number)) return false;
    return cocokCari(p);
  }), [daftar, cocokCari, filterStatus, filterTipe]);

  const adaFilterAktif = !!cari.trim() || filterTipe !== 'semua' || filterStatus !== STATUS_AWAL;
  const resetFilter = () => { setCari(''); setFilterTipe('semua'); setFilterStatus(STATUS_AWAL); };

  const hal = usePaginasi(tersaring);
  const { setHalaman } = hal;
  useEffect(() => { setHalaman(1); }, [cari, filterStatus, filterTipe, setHalaman]);

  return {
    cari, setCari, filterStatus, setFilterStatus, filterTipe, setFilterTipe, statistik, tersaring, adaFilterAktif,
    resetFilter, hal,
  };
}
