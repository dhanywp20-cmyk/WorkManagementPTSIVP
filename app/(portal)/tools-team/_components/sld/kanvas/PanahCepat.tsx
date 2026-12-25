'use client';
import { kotakTampak } from '@/lib/sld/gambar/geometri';
import type { Arah } from '@/lib/sld/sambung-cepat';
import type { Perangkat } from '@/lib/sld/tipe';
import { BIRU } from './KanvasBantu';

export function PanahCepat({ p, area, onTambah }: { p: Perangkat; area: { x: number; y: number; w: number; h: number }; onTambah: (arah: Arah) => void }) {
  const k = kotakTampak(p), b = area, cy = k.y + k.h / 2, cx = k.x + k.w / 2;
  const panah: [Arah, number, number, number][] = [
    ['atas', cx, k.y - 13, 0], ['bawah', cx, b.y + b.h + 3.5, 180], ['kiri', Math.min(k.x, b.x) - 3.5, cy, 270], ['kanan', Math.max(k.x + k.w + 13, b.x + b.w + 3.5), cy, 90],
  ];
  return panah.map(([arah, x, y, r]) => (
    <g key={arah} className="sld-panah-cepat" style={{ cursor: 'copy', touchAction: 'none' }} transform={`translate(${x} ${y}) rotate(${r})`}
      onPointerDown={e => { e.stopPropagation(); e.preventDefault(); onTambah(arah); }}>
      <title>{`Tambah perangkat sama di ${arah} + langsung sambung kabel`}</title>
      <circle r={3} fill="transparent" />
      <path d="M0 -1.9 L1.7 0.9 L-1.7 0.9 Z" fill={BIRU} />
    </g>
  ));
}
