import type { DefKolom } from '@/lib/tampilan/papan';

export const KOLOM_TICKET: DefKolom[] = [
  { k: 'Waiting Approval', judul: 'Menunggu approval', warna: '#f97316' },
  { k: 'Pending', judul: 'Pending', warna: '#f59e0b', cocok: ['Pending', 'Pending Action', 'Waiting PO from Sales'] },
  { k: 'Call', judul: 'Call', warna: '#0ea5e9' },
  { k: 'Onsite', judul: 'Onsite', warna: '#a855f7' },
  { k: 'In Progress', judul: 'In Progress', warna: '#3b82f6' },
  { k: 'Overdue', judul: 'Overdue', warna: '#dc2626' },
  { k: 'Solved', judul: 'Solved', warna: '#10b981' },
  { k: 'Rejected', judul: 'Ditolak', warna: '#ef4444', cocok: ['Rejected', 'Cancelled'] },
];
