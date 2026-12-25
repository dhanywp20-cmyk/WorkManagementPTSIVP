'use client';
import type React from 'react';
import { titikGB, tebalGB } from '@/lib/sld/gambar/garis-bebas';
import type { GarisBebas, Titik } from '@/lib/sld/tipe';
import { BIRU } from './KanvasBantu';

export function SentuhGarisBebas({ daftar, kursor, onTekan }: { daftar: GarisBebas[]; kursor: string; onTekan: (e: React.PointerEvent, id: string) => void }) {
  return daftar.map(g => {
    const [a, b] = titikGB(g);
    return <line key={g.id} x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke="transparent" strokeWidth={Math.max(2.4, tebalGB(g) + 1.6)} strokeLinecap="round"
      style={{ cursor: kursor, touchAction: 'none' }} onPointerDown={e => onTekan(e, g.id)} />;
  });
}

export function PeganganGarisBebas({ g, edit, onUjung }: { g: GarisBebas; edit: boolean; onUjung: (e: React.PointerEvent, u: 'a' | 'b') => void }) {
  const [a, b] = titikGB(g);
  return (
    <g>
      <line x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke={BIRU} strokeOpacity={0.35} strokeWidth={tebalGB(g) + 1.4} strokeLinecap="round" pointerEvents="none" />
      {edit && !g.kunci && ([['a', a], ['b', b]] as const).map(([u, t]) => (
        <g key={u} style={{ cursor: 'move', touchAction: 'none' }} aria-label={u === 'a' ? 'Seret ujung awal garis' : 'Seret ujung akhir garis'} onPointerDown={e => onUjung(e, u)}>
          <circle cx={t.x} cy={t.y} r={2.4} fill="transparent" />
          <circle cx={t.x} cy={t.y} r={1.1} fill="#fff" stroke={BIRU} strokeWidth={0.45} />
        </g>
      ))}
    </g>
  );
}

export const PratinjauGarisBebas = ({ dari, ke }: { dari: Titik; ke: Titik }) => (
  <g pointerEvents="none">
    <line x1={dari.x} y1={dari.y} x2={ke.x} y2={ke.y} stroke={BIRU} strokeWidth={0.5} strokeDasharray="1.5 1" />
    <circle cx={ke.x} cy={ke.y} r={0.9} fill={BIRU} />
  </g>
);
