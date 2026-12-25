import type { Ekspor } from '@/lib/dokumen/ekspor-tabel';
import type { Ticket } from '../shared';

export function dataEksporTiket(baris: Ticket[], terlambat: (t: Ticket) => boolean, filter: [string, string | null][]): Ekspor<Ticket> {
  return {
    judul: 'Daftar Ticket Troubleshooting', menu: 'Ticket Troubleshooting', warna: ['#e11d48', '#be123c'], baris, filter,
    kolom: [
      { judul: 'Tanggal', ambil: t => t.date },
      { judul: 'Project', ambil: t => t.project_name },
      { judul: 'Masalah', ambil: t => t.issue_case },
      { judul: 'Product', ambil: t => t.product },
      { judul: 'Sales', ambil: t => t.sales_name },
      { judul: 'Handler', ambil: t => t.assign_name },
      { judul: 'Status', ambil: t => (terlambat(t) && t.status !== 'Solved' ? `${t.status} (overdue)` : t.status) },
    ],
  };
}
