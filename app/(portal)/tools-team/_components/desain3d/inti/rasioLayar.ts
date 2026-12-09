import { bagianPanelRasio, RASIO_PROYEKTOR, rasioPanelDari, sinarProyektor } from './proyektor';
import type { Benda, RasioLayar, RasioProyektor, Ruang } from './tipe';

const pecah = (r: string): [number, number] => {
  if (r === '21:9') return [64, 27];
  const m = String(r).match(/^(\d+(?:\.\d+)?):(\d+(?:\.\d+)?)$/);
  return m ? [Number(m[1]), Number(m[2])] : [16, 9];
};
const kunciRasio = (r: string): RasioProyektor => (RASIO_PROYEKTOR[r as RasioProyektor] ? (r as RasioProyektor) : '16:9');

export function proyektorMenujuLayar(l: Benda, semua: Benda[], ruang: Ruang | null): Benda | null {
  if (!ruang) return null;
  for (const p of semua) if (p.jenis === 'proyektor' && sinarProyektor(p, semua, ruang).layar?.id === l.id) return p;
  return null;
}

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
