import { keDunia, sinarProyektor } from './proyektor';
import { daftarRuang } from './ruang';
import { pojokBenda } from './tampak2d';
import type { Benda, Ruang, Titik } from './tipe';

export const MAGNET_UKUR = 0.15;

const tengah = (a: Titik, b: Titik): Titik => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2];

export function titikPentingUkur(benda: Benda[], ruang: Ruang): Titik[] {
  const hasil: Titik[] = [];
  for (const b of benda) {
    if (b.jenis === 'proyektor') {
      const s = sinarProyektor(b, benda, ruang), [a, c, d, e] = s.sudut;
      hasil.push(s.asal, a, c, d, e, tengah(a, c), tengah(c, d), tengah(d, e), tengah(e, a), tengah(a, d));
    } else if (b.jenis === 'layar') {
      for (const [x, y] of [[-1, 0], [1, 0], [1, 1], [-1, 1]] as const) hasil.push(keDunia(b, [(x * b.w) / 2, y * b.h, b.d / 2]));
    }
  }
  return hasil;
}

export function magnetUkur(p: Titik, titik: Titik[], radius = MAGNET_UKUR): Titik | null {
  let terbaik: Titik | null = null, jarak = radius;
  for (const t of titik) {
    const j = Math.hypot(t[0] - p[0], t[1] - p[1], t[2] - p[2]);
    if (j <= jarak) { jarak = j; terbaik = t; }
  }
  return terbaik ? [Math.round(terbaik[0] * 1e4) / 1e4, Math.round(terbaik[1] * 1e4) / 1e4, Math.round(terbaik[2] * 1e4) / 1e4] : null;
}

export const MAGNET_UKUR_PX = 14;
export const bulatMm = (t: Titik): Titik => [Math.round(t[0] * 1000) / 1000, Math.round(t[1] * 1000) / 1000, Math.round(t[2] * 1000) / 1000];

/** Semua titik tempel penggaris: titik penting proyektor/layar, sudut benda yang tampil & sudut ruangan. */
export function titikMagnetUkur(benda: Benda[], ruang: Ruang): Titik[] {
  const ruangan = daftarRuang(ruang).flatMap(k => [0, k.t].flatMap(y => [[k.x0, y, 0], [k.x0 + k.p, y, 0], [k.x0, y, k.l], [k.x0 + k.p, y, k.l]] as Titik[]));
  return [...titikPentingUkur(benda, ruang), ...benda.flatMap(pojokBenda), ...ruangan];
}

export type ProyeksiLayar = (t: Titik) => { px: [number, number]; jarak: number } | null;

/**
 * Penggaris 3D: tempel ke titik penting hanya bila dekat kursor di LAYAR (piksel, ikut zoom)
 * dan tidak tersembunyi di belakang permukaan yang ditunjuk. Selain itu pakai titik kena apa adanya (presisi 1 mm).
 */
export function titikUkur3D(kena: Titik, kursor: [number, number], titik: Titik[], proyeksi: ProyeksiLayar, radiusPx = MAGNET_UKUR_PX): { t: Titik; magnet: boolean } {
  const dKena = proyeksi(kena)?.jarak ?? Infinity;
  let terbaik: Titik | null = null, jarak = radiusPx;
  for (const t of titik) {
    const p = proyeksi(t);
    if (!p || p.jarak > dKena * 1.03 + 0.02) continue;
    const j = Math.hypot(p.px[0] - kursor[0], p.px[1] - kursor[1]);
    if (j <= jarak) { jarak = j; terbaik = t; }
  }
  return terbaik ? { t: bulatMm(terbaik), magnet: true } : { t: bulatMm(kena), magnet: false };
}
