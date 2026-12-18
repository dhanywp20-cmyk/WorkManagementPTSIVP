import { WAJIB_LISENSI } from './mode';
import { fiturAvBoleh, menuBoleh, type StatusLisensi } from './inti';
import { fiturAvJalur, modulJalur } from './edisi';

export type StatusLisensiKlien = Omit<StatusLisensi, 'id' | 'domain'>;

const INDUK: Record<string, string> = { 'tools-pustaka': 'tools-team' };
const FITUR_MENU: Record<string, string> = { 'tools-pustaka': 'pustaka' };

let sekarang: StatusLisensiKlien | null = null;

export const setelLisensiKlien = (s: StatusLisensiKlien | null) => { sekarang = s; };

export function modulBoleh(kunci: string): boolean {
  if (!WAJIB_LISENSI || typeof window === 'undefined') return true;
  return !!sekarang && menuBoleh(INDUK[kunci] ?? kunci, sekarang) && (!FITUR_MENU[kunci] || fiturAvBoleh(FITUR_MENU[kunci], sekarang));
}

export function alatAvBoleh(kunci: string): boolean {
  if (!WAJIB_LISENSI || typeof window === 'undefined') return true;
  return !!sekarang && fiturAvBoleh(kunci, sekarang);
}

export function urlBoleh(url: string | null | undefined): boolean {
  if (!WAJIB_LISENSI || !url) return true;
  let jalur = url;
  try { jalur = new URL(url, 'http://x').pathname; } catch { return true; }
  const m = modulJalur(jalur), f = fiturAvJalur(jalur);
  return (!m || modulBoleh(m.kunci)) && (!f || alatAvBoleh(f.kunci));
}
