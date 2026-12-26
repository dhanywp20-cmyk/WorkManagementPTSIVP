import type { AuditRow } from './tipe';

export const MODUL_AUDIT: { kunci: string; label: string; ikon: string; nilai: string[] }[] = [
  { kunci: 'ticket', label: 'Ticket Troubleshooting', ikon: '🎫', nilai: ['ticket'] },
  { kunci: 'reminder', label: 'Reminder Schedule', ikon: '📅', nilai: ['reminder', 'reminder-schedule'] },
  { kunci: 'project', label: 'Request Design Project', ikon: '🏗️', nilai: ['project', 'require'] },
  { kunci: 'project-progress', label: 'Project Progress', ikon: '📊', nilai: ['project-progress', 'checklist'] },
  { kunci: 'movement', label: 'Unit Movement', ikon: '🚚', nilai: ['movement'] },
  { kunci: 'incentive', label: 'Incentive', ikon: '💰', nilai: ['incentive', 'incentive-pts'] },
  { kunci: 'form-review', label: 'Form BAST & Demo', ikon: '⭐', nilai: ['form-review'] },
  { kunci: 'learning', label: 'Learning Center', ikon: '🎓', nilai: ['learning-center', 'learning'] },
  { kunci: 'daily-report', label: 'Daily Report', ikon: '📈', nilai: ['daily-report'] },
  { kunci: 'tech-note', label: 'Tech Note', ikon: '📝', nilai: ['tech-note'] },
  { kunci: 'kpi', label: 'KPI Team', ikon: '📊', nilai: ['kpi-team', 'kpi'] },
  { kunci: 'piket', label: 'Piket Showroom', ikon: '🏪', nilai: ['piket', 'picket-showroom'] },
  { kunci: 'user', label: 'Pengguna', ikon: '👥', nilai: ['user'] },
  { kunci: 'system', label: 'Sistem', ikon: '⚙️', nilai: ['system'] },
];

export const AKSI_AUDIT: { nilai: string; label: string }[] = [
  { nilai: 'create', label: 'Dibuat' }, { nilai: 'update', label: 'Diubah' }, { nilai: 'delete', label: 'Dihapus' },
  { nilai: 'assign', label: 'Di-assign' }, { nilai: 'approve', label: 'Disetujui' }, { nilai: 'reject', label: 'Ditolak' },
  { nilai: 'status_change', label: 'Status diubah' }, { nilai: 'mark_done', label: 'Ditandai selesai' }, { nilai: 'export', label: 'Diekspor' },
];

export const STATUS_AUDIT = ['Waiting Approval', 'Pending', 'Call', 'Onsite', 'In Progress', 'Overdue', 'Solved'];

export const modulAudit = (nilai: string) => MODUL_AUDIT.find(m => m.nilai.includes(nilai));

export const labelAksiAudit = (nilai: string) => AKSI_AUDIT.find(a => a.nilai === nilai)?.label ?? nilai;

export const kataAudit = (teks: string) => teks.replace(/[^\p{L}\p{N}\s._@/-]/gu, ' ').replace(/\s+/g, ' ').trim().slice(0, 80);

const waktu = (r: AuditRow) => new Date(r.created_at).getTime();

export function gabungAudit(sumber: AuditRow[][], batas: number): { baris: AuditRow[]; adaLagi: boolean } {
  const terpotong = sumber.filter(s => s.length >= batas);
  const tepi = Math.max(-Infinity, ...terpotong.map(s => Math.min(...s.map(waktu))));
  const baris = sumber.flat().filter(r => waktu(r) >= tepi).sort((a, b) => waktu(b) - waktu(a));
  return { baris, adaLagi: terpotong.length > 0 };
}
