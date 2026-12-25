import type { Ekspor } from '@/lib/dokumen/ekspor-tabel';
import { type Reminder, STATUS_CONFIG } from '../shared';

export function dataEksporJadwal(baris: Reminder[], filter: [string, string | null][]): Ekspor<Reminder> {
  return {
    judul: 'Daftar Request Schedule', menu: 'Request Schedule', warna: ['#e11d48', '#be123c'], baris, filter,
    kolom: [
      { judul: 'Tanggal', ambil: r => [r.due_date, r.due_time?.slice(0, 5)].filter(Boolean).join(' ') },
      { judul: 'Project', ambil: r => r.project_name },
      { judul: 'Kategori', ambil: r => r.category },
      { judul: 'Lokasi', ambil: r => r.address },
      { judul: 'Sales', ambil: r => r.sales_name },
      { judul: 'Team Handler', ambil: r => r.assign_name },
      { judul: 'Status', ambil: r => STATUS_CONFIG[r.status]?.label ?? r.status },
    ],
  };
}
