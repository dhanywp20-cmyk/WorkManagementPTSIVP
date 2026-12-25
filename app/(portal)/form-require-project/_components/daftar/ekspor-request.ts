import type { Ekspor } from '@/lib/dokumen/ekspor-tabel';
import { statusConfig, type ProjectRequest } from '../shared';

const tanggal = (v?: string | null) => {
  if (!v) return '';
  const d = new Date(v);
  return Number.isNaN(d.getTime()) ? v : d.toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' });
};

const labelStatus = (s: string) => {
  const l = statusConfig[s]?.label;
  return l ? l.slice(l.indexOf(' ') + 1) : s;
};

const nilaiFilter = (v: string) => (v === 'all' ? '' : v);

export function dataEksporRequest(baris: ProjectRequest[], filter: [string, string][]): Ekspor<ProjectRequest> {
  return {
    judul: 'Daftar Request Design Project', menu: 'Request Design Project', warna: ['#7c3aed', '#5b21b6'], baris,
    filter: filter.map(([k, v]) => [k, nilaiFilter(v)]),
    kolom: [
      { judul: 'Tanggal', ambil: r => tanggal(r.created_at) },
      { judul: 'Project', ambil: r => r.project_name },
      { judul: 'Ruangan', ambil: r => r.room_name },
      { judul: 'Lokasi', ambil: r => r.project_location },
      { judul: 'Sales', ambil: r => [r.sales_name, r.sales_division].filter(Boolean).join(' · ') },
      { judul: 'Requester', ambil: r => r.requester_name },
      { judul: 'Handler', ambil: r => r.assign_name },
      { judul: 'Status', ambil: r => labelStatus(r.status) },
      { judul: 'Due date', ambil: r => tanggal(r.due_date) },
    ],
  };
}
