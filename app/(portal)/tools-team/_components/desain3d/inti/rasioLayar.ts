import { bagianPanelRasio, RASIO_PROYEKTOR, rasioPanelDari, sinarProyektor } from './proyektor';
import type { Benda, RasioLayar, RasioProyektor, Ruang } from './tipe';

const pecah = (r: string): [number, number] => {
  if (r === '21:9') return [64, 27];
  const m = String(r).match(/^(\d+(?:\.\d+)?):(\d+(?:\.\d+)?)$/);
  return m ? [Number(m[1]), Number(m[2])] : [16, 9];
};
const kunciRasio = (r: string): RasioProyektor => (RASIO_PROYEKTOR[r as RasioProyektor] ? (r as RasioProyektor) : '16:9');

/** Proyektor yang sinarnya jatuh ke layar ini (dipakai sebagai acuan panel saat ganti rasio layar). */
export function proyektorMenujuLayar(l: Benda, semua: Benda[], ruang: Ruang | null): Benda | null {
  if (!ruang) return null;
  for (const p of semua) if (p.jenis === 'proyektor' && sinarProyektor(p, semua, ruang).layar?.id === l.id) return p;
  return null;
}

/**
 * Ganti rasio layar proyektor seperti kalkulator Panasonic TDC (jarak tetap, gambar mengikuti panel):
 * sinyal yang lebih lebar dari / sama dengan panel = lebar tetap, tinggi berubah (letterbox);
 * sinyal yang lebih sempit dari panel = tinggi tetap, lebar berubah (pillarbox).
 * Contoh TDC PT-MZ882 (WUXGA) di 5 m: 16:10 3,084 × 1,928 → 16:9 3,084 × 1,735 → 21:9 3,084 × 1,301 → 4:3 2,570 × 1,927.
 * Tanpa proyektor yang mengarah ke layar: lebar tetap, tinggi yang berubah.
 */
export function gantiRasioLayar(l: Benda, rasio: RasioLayar, panel: RasioProyektor | null): { rasio: RasioLayar; diag: number; w: number; h: number } {
  const lama = l.rasio ?? '16:9', [a, b] = pecah(rasio);
  let w = l.w;
  if (panel) {
    const bLama = bagianPanelRasio(panel, kunciRasio(lama)), bBaru = bagianPanelRasio(panel, kunciRasio(rasio));
    w = (l.w / bLama.lebar) * bBaru.lebar;
  }
  const h = (w * b) / a;
  return { rasio, diag: Math.round((Math.hypot(w, h) / 0.0254) * 100) / 100, w, h };
}

export const panelUntukLayar = (l: Benda, semua: Benda[], ruang: Ruang | null): RasioProyektor | null => {
  const p = proyektorMenujuLayar(l, semua, ruang);
  return p?.resolusiProyektor ? rasioPanelDari(p) : null;
};
