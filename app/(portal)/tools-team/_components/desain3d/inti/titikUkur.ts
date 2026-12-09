import { keDunia, sinarProyektor } from './proyektor';
import type { Benda, Ruang, Titik } from './tipe';

/** Jarak tangkap magnet penggaris (m): klik sedekat ini ke titik penting langsung menempel tepat di titik itu. */
export const MAGNET_UKUR = 0.15;

const tengah = (a: Titik, b: Titik): Titik => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2];

/**
 * Titik penting untuk penggaris: pojok, tengah sisi & pusat gambar proyektor (persis ukuran kalkulator lensa:
 * lebar = (L + b) / TR), titik lensa, dan pojok muka layar proyektor. Supaya ukuran yang dibaca penggaris
 * sama dengan kalkulator, bukan selisih karena klik meleset atau dibulatkan ke grid.
 */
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

/** Titik penting terdekat dalam radius magnet, atau null. */
export function magnetUkur(p: Titik, titik: Titik[], radius = MAGNET_UKUR): Titik | null {
  let terbaik: Titik | null = null, jarak = radius;
  for (const t of titik) {
    const j = Math.hypot(t[0] - p[0], t[1] - p[1], t[2] - p[2]);
    if (j <= jarak) { jarak = j; terbaik = t; }
  }
  return terbaik ? [Math.round(terbaik[0] * 1e4) / 1e4, Math.round(terbaik[1] * 1e4) / 1e4, Math.round(terbaik[2] * 1e4) / 1e4] : null;
}
