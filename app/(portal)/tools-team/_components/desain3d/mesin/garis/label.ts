import { type KotakLayar, tataLabelProduk } from './label-produk';
import type { Mesin } from '../tipe';

export const PRIORITAS_LABEL = { ruang: 1, sedang: 2, ukur: 3 } as const;
export const mengalah = (el: HTMLElement, p: number = PRIORITAS_LABEL.sedang) => { el.dataset.mengalah = String(p); return el; };

export function hindariTumpuk(wadah: HTMLElement, m: Mesin) {
  const penting: DOMRect[] = [];
  wadah.querySelectorAll<HTMLElement>('[data-penting]').forEach(el => {
    const r = el.style.display === 'none' ? null : el.getBoundingClientRect();
    if (r?.width) penting.push(r);
  });
  const tabrak = (r: DOMRect, daftar: DOMRect[]) => daftar.some(a => r.left < a.right + 2 && r.right > a.left - 2 && r.top < a.bottom + 1 && r.bottom > a.top - 1);
  const terpakai = [...penting];
  [...wadah.querySelectorAll<HTMLElement>('[data-mengalah]')]
    .sort((a, b) => Number(b.dataset.mengalah || 1) - Number(a.dataset.mengalah || 1))
    .forEach(el => {
      if (el.style.display === 'none') return;
      el.style.visibility = 'visible';
      const r = el.getBoundingClientRect();
      if (!r.width) return;
      const lama = Number(el.dataset.geserY || 0), langkah = Math.min(8, r.height + 3);
      for (const k of [0, -1, 1, -2, 2, -3, 3, -4, 4, -5, 5, -6, 6, -7, 7, -8, 8]) {
        const dy = k * langkah, c = new DOMRect(r.left, r.top - lama + dy, r.width, r.height);
        if (tabrak(c, terpakai)) continue;
        el.style.marginTop = dy ? `${dy}px` : ''; el.dataset.geserY = String(dy);
        terpakai.push(c);
        return;
      }
      el.style.visibility = 'hidden';
    });
  tataLabelProduk(m, wadah, terpakai.map((r): KotakLayar => ({ l: r.left, t: r.top, r: r.right, b: r.bottom })));
}

export function aturTeksTersembunyi(m: Mesin, sembunyi: boolean) {
  m.labelRenderer.domElement.style.display = sembunyi ? 'none' : '';
}
const teksTersembunyi = (m: Mesin) => m.labelRenderer.domElement.style.display === 'none';

type KotakFoto = [number, number, number, number];
const tabrakFoto = (a: KotakFoto, b: KotakFoto) => a[0] < b[2] && b[0] < a[2] && a[1] < b[3] && b[1] < a[3];

export function gambarLabel(m: Mesin, g: CanvasRenderingContext2D, w: number, h: number) {
  if (teksTersembunyi(m)) return;
  const skala = (w / Math.max(1, m.renderer.domElement.clientWidth || w)) * 1.35;
  const v = new m.THREE.Vector3(), tugas: { p: number; kotak: KotakFoto; gambar: () => void }[] = [];
  m.scene.updateMatrixWorld();
  m.scene.traverseVisible(o => {
    const el = (o as { element?: HTMLElement }).element;
    if (!(o as { isCSS2DObject?: boolean }).isCSS2DObject || !el || el.style.display === 'none') return;
    const teks = (el.dataset.teks || el.innerText || el.textContent || '').trim(); if (!teks) return;
    v.setFromMatrixPosition(o.matrixWorld).project(m.kamera);
    if (v.z < -1 || v.z > 1) return;
    const x0 = ((v.x + 1) / 2) * w, y0 = ((1 - v.y) / 2) * h + Number(el.dataset.geserY || 0) * (skala / 1.35);
    let x = x0, y = y0;
    const isi = el.dataset.produk ? el.querySelector<HTMLElement>('[data-isi]') : null;
    const px = skala / 1.35, garis = isi && el.dataset.ox !== undefined;
    if (garis) { x += Number(el.dataset.ox) * px; y += Number(el.dataset.oy) * px; }
    const cs = getComputedStyle(isi ?? el);
    const uk = (parseFloat(cs.fontSize) || 11) * skala;
    const font = `${cs.fontWeight || '600'} ${uk}px ${cs.fontFamily || 'system-ui, sans-serif'}`;
    g.font = font;
    const baris = teks.split(/\n/).map(b => b.trim()).filter(Boolean);
    const lebar = Math.max(...baris.map(b => g.measureText(b).width));
    const padX = 6 * skala, tb = uk * 1.3, kw = lebar + padX * 2, kh = baris.length * tb + 4 * skala;
    const tegak = (cs.writingMode || '').startsWith('vertical');
    const c = (o as { center?: { x: number; y: number } }).center;
    const dx = c ? (0.5 - c.x) * kw : 0;
    const dy = isi ? 0 : Number(el.dataset.dy || 0) * (kh / 2 + 1 * skala) + (c ? (0.5 - c.y) * kh : 0);
    const latar = cs.backgroundColor && cs.backgroundColor !== 'rgba(0, 0, 0, 0)' && cs.backgroundColor !== 'transparent' ? cs.backgroundColor : 'rgba(15,23,42,0.85)';
    const warna = cs.color || '#ffffff', kiri = cs.textAlign === 'left' || cs.textAlign === 'start';
    const [bw, bh] = tegak ? [kh, kw] : [kw, kh], cx = x + dx, cy = y + dy;
    const p = el.dataset.penting ? 9 : isi ? 2.5 : Number(el.dataset.mengalah || 2);
    tugas.push({ p, kotak: [cx - bw / 2, cy - bh / 2, cx + bw / 2, cy + bh / 2], gambar: () => {
      if (garis) {
        g.save(); g.strokeStyle = '#64748b'; g.fillStyle = '#64748b'; g.lineWidth = Math.max(1, px);
        g.beginPath(); g.moveTo(x0, y0); g.lineTo(x, y); g.stroke();
        g.beginPath(); g.arc(x0, y0, 2 * px, 0, Math.PI * 2); g.fill(); g.restore();
      }
      g.save();
      g.font = font;
      g.translate(cx, cy);
      if (tegak) g.rotate(Math.PI / 2);
      g.save();
      g.shadowColor = 'rgba(0,0,0,0.3)'; g.shadowBlur = 3 * skala; g.shadowOffsetY = 1 * skala;
      g.fillStyle = latar;
      g.beginPath();
      if (typeof g.roundRect === 'function') g.roundRect(-kw / 2, -kh / 2, kw, kh, 6 * skala); else g.rect(-kw / 2, -kh / 2, kw, kh);
      g.fill();
      g.restore();
      g.fillStyle = warna; g.textAlign = kiri ? 'left' : 'center'; g.textBaseline = 'middle';
      baris.forEach((b, i) => g.fillText(b, kiri ? -kw / 2 + padX : 0, -kh / 2 + 2 * skala + tb * (i + 0.5)));
      g.restore();
    } });
  });
  const terpakai: KotakFoto[] = [], jeda = 2 * skala;
  for (const t of tugas.sort((a, b) => b.p - a.p)) {
    const k: KotakFoto = [t.kotak[0] - jeda, t.kotak[1] - jeda, t.kotak[2] + jeda, t.kotak[3] + jeda];
    if (t.p < 9 && terpakai.some(q => tabrakFoto(q, k))) continue;
    terpakai.push(k); t.gambar();
  }
}
