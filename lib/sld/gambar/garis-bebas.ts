import { n } from './teks';
import type { GarisBebas, JenisUjung, Titik } from '../tipe';
import { keduaUjung } from './ujung-garis';
import { WARNA_ZONA } from '../zona';

export const GAYA_GARIS_BEBAS = { tebal: 0.45, awal: 'tidak' as JenisUjung, akhir: 'panah' as JenisUjung } as const;
export const TEBAL_CEPAT_GARIS = [0.3, 0.45, 0.8, 1.2, 2] as const;
export const PANJANG_MIN_GARIS = 2;

const setengah = (v: number) => Math.round(v * 2) / 2;
const sen = (v: number) => Math.round(v * 100) / 100;

export const tebalGB = (g: Pick<GarisBebas, 'tebal'>) => g.tebal ?? GAYA_GARIS_BEBAS.tebal;
export const skalaGB = (g: Pick<GarisBebas, 'skalaUjung'>) => g.skalaUjung ?? 1;
export const warnaGB = (g: Pick<GarisBebas, 'warna'>) => WARNA_ZONA[g.warna] ?? WARNA_ZONA.abu;
export const ujungGB = (g: Pick<GarisBebas, 'ujungAwal' | 'ujungAkhir'>) => ({ awal: g.ujungAwal ?? GAYA_GARIS_BEBAS.awal, akhir: g.ujungAkhir ?? GAYA_GARIS_BEBAS.akhir });
export const titikGB = (g: Pick<GarisBebas, 'x' | 'y' | 'dx' | 'dy'>): [Titik, Titik] => [{ x: g.x, y: g.y }, { x: sen(g.x + g.dx), y: sen(g.y + g.dy) }];
export const kotakGB = (g: Pick<GarisBebas, 'x' | 'y' | 'dx' | 'dy'>) => ({ x: Math.min(g.x, g.x + g.dx), y: Math.min(g.y, g.y + g.dy), w: Math.abs(g.dx), h: Math.abs(g.dy) });
export const putusGB = (g: Pick<GarisBebas, 'tebal'>) => { const f = Math.max(1, tebalGB(g) / 0.6); return `${n(2.2 * f)} ${n(1.3 * f)}`; };

export function arahGaris(dari: Titik, ke: Titik, kunci: boolean): Titik {
  if (!kunci) return { x: setengah(ke.x), y: setengah(ke.y) };
  const dx = ke.x - dari.x, dy = ke.y - dari.y, k = Math.round(Math.atan2(dy, dx) / (Math.PI / 4)) * (Math.PI / 4);
  const ux = Math.round(Math.cos(k)), uy = Math.round(Math.sin(k)), l = Math.hypot(dx, dy);
  const p = setengah(ux && uy ? l / Math.SQRT2 : l);
  return { x: dari.x + ux * p, y: dari.y + uy * p };
}

export function ubahUjungGB(g: GarisBebas, ujung: 'a' | 'b', p: Titik): Pick<GarisBebas, 'x' | 'y' | 'dx' | 'dy'> {
  const [a, b] = titikGB(g);
  return ujung === 'b' ? { x: a.x, y: a.y, dx: sen(p.x - a.x), dy: sen(p.y - a.y) } : { x: p.x, y: p.y, dx: sen(b.x - p.x), dy: sen(b.y - p.y) };
}

export function svgGarisBebas(g: GarisBebas): string {
  const c = warnaGB(g), t = tebalGB(g), u = ujungGB(g);
  const k = keduaUjung(titikGB(g), u.awal, u.akhir, c, t, skalaGB(g));
  const [a, b] = k.titik;
  return `<path d="M${n(a.x)} ${n(a.y)} L${n(b.x)} ${n(b.y)}" fill="none" stroke="${c}" stroke-width="${n(t)}" stroke-linecap="round"`
    + `${g.putus ? ` stroke-dasharray="${putusGB(g)}"` : ''}/>${k.svg}`;
}
