'use client';
import { WARNA_STATUS_TICKET } from '@/lib/tampilan/token';
import { tanggalLokal } from '@/lib/umum/tanggal-lokal';

export const STATUS_COLORS: Record<string, string> = WARNA_STATUS_TICKET;

export const CATEGORY_COLORS: Record<string, string> = {
  'Demo Product': '#3b82f6', 'Meeting & Survey': '#8b5cf6', 'Konfigurasi': '#10b981',
  'Konfigurasi & Training': '#06b6d4', 'Troubleshooting': '#ef4444',
  'Training': '#f59e0b', 'Internal': '#6b7280',
};

export function batasDenganLainnya<T extends { count: number }>(
  daftar: T[], n: number, buatLainnya: (sisaCount: number) => T,
): T[] {
  if (daftar.length <= n) return daftar;
  const sisa = daftar.slice(n).reduce((s, d) => s + d.count, 0);
  return [...daftar.slice(0, n), buatLainnya(sisa)];
}

export const monthStart = () => { const d = new Date(); return tanggalLokal(new Date(d.getFullYear(), d.getMonth(), 1)); };

export { TrenBulanan } from '@/components/grafik/GrafikKpi';

export function inisial(nama: string) {
  return nama.trim().split(/\s+/).slice(0, 2).map(w => w[0]?.toUpperCase() ?? '').join('') || '?';
}
