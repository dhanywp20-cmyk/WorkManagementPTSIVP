import { useLayoutEffect, useRef, type CSSProperties } from 'react';

const UKUR = 200;
const JARAK = -0.055;
const TINGGI_BARIS = 0.74;

interface Titik { x: number; y: number; ruang: number; lebar: number }

export function cariTitikZoom(teks: string, keluarga: string): Titik | null {
  const kanvas = document.createElement('canvas');
  kanvas.width = Math.ceil(UKUR * (teks.length * 1.1 + 1));
  kanvas.height = UKUR * 2;
  const c = kanvas.getContext('2d', { willReadFrequently: true });
  if (!c) return null;
  c.font = `800 ${UKUR}px ${keluarga}`;
  c.fontKerning = 'none';
  let x = 0, awalAkhir = 0;
  for (const huruf of teks) {
    awalAkhir = x;
    c.fillText(huruf, x, UKUR * 1.4);
    x += c.measureText(huruf).width + JARAK * UKUR;
  }
  const ukuran = c.measureText(teks);
  const data = c.getImageData(0, 0, kanvas.width, kanvas.height).data;
  const isi = (px: number, py: number) => px >= 0 && py >= 0 && px < kanvas.width && py < kanvas.height && data[(py * kanvas.width + px) * 4 + 3] > 200;
  const arah = Array.from({ length: 16 }, (_, i) => [Math.cos(i * Math.PI / 8), Math.sin(i * Math.PI / 8)]);
  const calon: { px: number; py: number; ruang: number }[] = [];
  for (let py = 0; py < kanvas.height; py += 4) {
    for (let px = Math.max(0, Math.floor(awalAkhir)); px < kanvas.width; px += 4) {
      if (!isi(px, py)) continue;
      let r = 0;
      while (r < UKUR && arah.every(([ax, ay]) => isi(Math.round(px + ax * (r + 1)), Math.round(py + ay * (r + 1))))) r++;
      calon.push({ px, py, ruang: r });
    }
  }
  const terluas = Math.max(0, ...calon.map(t => t.ruang));
  if (!terluas) return null;
  const terbaik = calon.filter(t => t.ruang >= terluas * 0.8).reduce((a, t) => (t.px > a.px ? t : a));
  const naik = ukuran.fontBoundingBoxAscent, turun = ukuran.fontBoundingBoxDescent;
  const garisDasar = (TINGGI_BARIS * UKUR - (naik + turun)) / 2 + naik;
  return {
    x: terbaik.px / UKUR,
    y: (terbaik.py - UKUR * 1.4 + garisDasar) / UKUR,
    ruang: terbaik.ruang / UKUR,
    lebar: x / UKUR,
  };
}

export function useHurufJendela(teks: string, aktif: boolean) {
  const ref = useRef<HTMLSpanElement>(null);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el || !aktif || !teks) return;
    const t = cariTitikZoom(teks, getComputedStyle(el).fontFamily);
    if (!t) return;
    const ukuran = Math.min(window.innerWidth * 0.87 / t.lebar, window.innerHeight * 0.92);
    const jauh = Math.hypot(window.innerWidth, window.innerHeight);
    const skala = Math.min(90, Math.max(20, jauh / (t.ruang * ukuran)));
    const gaya: Record<string, string> = {
      '--huruf-x': `${t.x}em`, '--huruf-y': `${t.y}em`, '--huruf-ukuran': `${ukuran}px`, '--huruf-skala': String(skala),
    };
    for (const [nama, nilai] of Object.entries(gaya)) el.style.setProperty(nama, nilai);
  }, [teks, aktif]);
  const awal = { '--huruf-ukuran': `min(${Math.round(130 / Math.max(1, teks.length))}vw, 92vh)` } as CSSProperties;
  return { ref, awal };
}
