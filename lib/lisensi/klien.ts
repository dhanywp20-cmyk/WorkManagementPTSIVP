import { WAJIB_LISENSI } from './mode';
import { menuBoleh, type StatusLisensi } from './inti';
import { modulJalur } from './edisi';

export type StatusLisensiKlien = Omit<StatusLisensi, 'id' | 'domain'>;

const INDUK: Record<string, string> = { 'tools-pustaka': 'tools-team' };

let sekarang: StatusLisensiKlien | null = null;

export const setelLisensiKlien = (s: StatusLisensiKlien | null) => { sekarang = s; };

export function modulBoleh(kunci: string): boolean {
  if (!WAJIB_LISENSI || typeof window === 'undefined') return true;
  return !!sekarang && menuBoleh(INDUK[kunci] ?? kunci, sekarang);
}

export function urlBoleh(url: string | null | undefined): boolean {
  if (!WAJIB_LISENSI || !url) return true;
  let jalur = url;
  try { jalur = new URL(url, 'http://x').pathname; } catch { return true; }
  const m = modulJalur(jalur);
  return !m || modulBoleh(m.kunci);
}
