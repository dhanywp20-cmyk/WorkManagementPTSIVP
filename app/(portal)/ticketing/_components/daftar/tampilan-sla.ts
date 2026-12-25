import type { HasilSla } from '@/lib/tiket/sla';

export const WARNA_SLA: Record<HasilSla['tingkat'], string> = {
  aman: 'bg-emerald-50 text-emerald-700',
  hampir: 'bg-amber-100 text-amber-800',
  lewat: 'bg-red-100 text-red-700',
};

export const judulSla = (t: { priority?: string | null }, sla: HasilSla) =>
  `Prioritas ${t.priority ?? 'Medium'}: respons maksimal ${sla.batasJam} jam sejak aktivitas terakhir`;
