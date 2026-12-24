import { SIDIK_TEKS_USANG } from './teks-usang-daftar';

export const KUNCI_VERSI_TEKS = 'versiTeksLogin';
export const VERSI_TEKS = '2';

export function sidikTeks(teks: string): string {
  let sidik = 0x811c9dc5;
  for (let i = 0; i < teks.length; i++) sidik = Math.imul(sidik ^ teks.charCodeAt(i), 0x01000193);
  return (sidik >>> 0).toString(16).padStart(8, '0');
}

function teksUsang(kunci: string, nilai: unknown): boolean {
  return typeof nilai === 'string' && (SIDIK_TEKS_USANG[kunci]?.includes(sidikTeks(nilai.replace(/\r\n/g, '\n').trim())) ?? false);
}

export function buangTeksUsang<T extends object>(tersimpan: T): T {
  if ((tersimpan as Record<string, unknown>)[KUNCI_VERSI_TEKS] === VERSI_TEKS) return tersimpan;
  return Object.fromEntries(Object.entries(tersimpan).filter(([kunci, nilai]) => !teksUsang(kunci, nilai))) as T;
}
