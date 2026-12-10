'use client';
import type React from 'react';
import type { Perangkat } from '@/lib/sld/tipe';
import { BIRU } from './KanvasBantu';

type Mode = 'ukur' | 'putar' | 'sambung';

export function PeganganPerangkat({ p, b, putar, mulai }: {
  p: Perangkat; b: { x: number; y: number; w: number; h: number }; putar: boolean; mulai: (e: React.PointerEvent, m: Mode) => void;
}) {
  const cx = p.x + p.w / 2, ky = p.y + p.h / 2, kx = p.x + p.w + 4;
  return (
    <g>
      <rect x={b.x - 0.8} y={b.y - 0.8} width={b.w + 1.6} height={b.h + 1.6} fill="none" stroke={BIRU} strokeWidth={0.35} strokeDasharray="1.2 0.8" pointerEvents="none" />
      <rect x={p.x} y={p.y} width={p.w} height={p.h} fill="none" stroke={BIRU} strokeWidth={0.25} strokeOpacity={0.6} pointerEvents="none" />
      <rect x={p.x + p.w - 1.4} y={p.y + p.h - 1.4} width={2.8} height={2.8} fill="#fff" stroke={BIRU} strokeWidth={0.4}
        style={{ cursor: 'nwse-resize', touchAction: 'none' }} aria-label="Ubah ukuran gambar" onPointerDown={e => mulai(e, 'ukur')} />
      <g style={{ cursor: 'grab', touchAction: 'none' }} aria-label="Seret untuk memutar perangkat" onPointerDown={e => mulai(e, 'putar')}>
        <line x1={cx} y1={p.y - 0.8} x2={cx} y2={p.y - 3.6} stroke={BIRU} strokeWidth={0.3} />
        <circle cx={cx} cy={p.y - 5} r={5} fill="transparent" />
        <circle cx={cx} cy={p.y - 5} r={1.5} fill="#fff" stroke={BIRU} strokeWidth={0.45} />
        {putar && <text x={cx + 2.6} y={p.y - 4} fontSize={2.6} fill={BIRU} fontWeight={700}>{p.putar ?? 0}°</text>}
      </g>
      <g style={{ cursor: 'crosshair', touchAction: 'none' }} aria-label="Tarik untuk menyambung kabel" onPointerDown={e => mulai(e, 'sambung')}>
        <circle cx={kx} cy={ky} r={6} fill="transparent" />
        <circle cx={kx} cy={ky} r={2.6} fill={BIRU} />
        <path d={`M${kx - 1.4} ${ky} h2.8 M${kx} ${ky - 1.4} v2.8`} stroke="#fff" strokeWidth={0.5} />
      </g>
    </g>
  );
}
