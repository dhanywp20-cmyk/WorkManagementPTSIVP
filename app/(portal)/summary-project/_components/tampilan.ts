import type { CSSProperties } from 'react';
import type { RingkasanProject } from '@/lib/proyek/ringkasan';
import { WARNA, warnaUntukStatus } from '@/lib/tampilan/token';

export const THEME = { color: '#6366f1', colorLight: '#4f46e5' };
export const fontMono: CSSProperties = { fontFamily: "'JetBrains Mono', ui-monospace, monospace" };

export type AktivitasTipe = 'schedule' | 'ticket' | 'design' | 'review';

export const TIPE_CFG: Record<AktivitasTipe, { label: string; pendek: string; color: string; bg: string; icon: string }> = {
  schedule: { label: 'REQUEST SCHEDULE', pendek: 'Schedule', color: '#0891b2', bg: '#ecfeff', icon: '🗓️' },
  ticket:   { label: 'TROUBLESHOOTING',  pendek: 'Ticket',   color: '#dc2626', bg: '#fef2f2', icon: '🎫' },
  design:   { label: 'DESIGN PROJECT',   pendek: 'Design',   color: '#7c3aed', bg: '#f5f3ff', icon: '🏗️' },
  review:   { label: 'FORM REVIEW',      pendek: 'Review',   color: '#b45309', bg: '#fffbeb', icon: '⭐' },
};

export const STATUS_PROJECT: Record<RingkasanProject['status'], string> = {
  active: 'Aktif', done: 'Selesai', archived: 'Diarsipkan',
};

export const STATUS_PROJECT_WARNA: Record<RingkasanProject['status'], { color: string; bg: string }> = {
  active: { color: '#4f46e5', bg: '#eef2ff' },
  done: { color: '#059669', bg: '#ecfdf5' },
  archived: { color: '#64748b', bg: '#f1f5f9' },
};

export const warnaStatus = (s: string): string => WARNA[warnaUntukStatus(s)].utama;

export function fmtTgl(s: string | null): string {
  if (!s) return '-';
  return new Date(s).toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' });
}

export function fmtRentang(a: { tanggal: string | null; tanggalAkhir?: string; jumlahHari?: number }): string {
  if (!a.tanggal || !a.tanggalAkhir) return fmtTgl(a.tanggal);
  const awal = new Date(a.tanggal), akhir = new Date(a.tanggalAkhir);
  const awalTeks = awal.getFullYear() === akhir.getFullYear()
    ? awal.toLocaleDateString('id-ID', { day: '2-digit', month: 'short' })
    : fmtTgl(a.tanggal);
  return `${awalTeks} – ${fmtTgl(a.tanggalAkhir)}${a.jumlahHari ? ` (${a.jumlahHari} hari)` : ''}`;
}
