'use client';
import React from 'react';

const VERSI = process.env.NEXT_PUBLIC_VERSI_APP || '';

export function ChipVersi({ gaya = 'gelap', className = 'inline-flex' }: {
  gaya?: 'gelap' | 'terang';
  className?: string;
}) {
  if (!VERSI) return null;

  const terang = gaya === 'terang';
  return (
    <span
      title={`Versi ${VERSI}`}
      className={`items-center px-2.5 py-1 rounded-full text-[11px] font-semibold tracking-wide ${className}`}
      style={terang
        ? { color: 'rgba(255,255,255,0.72)', background: 'rgba(255,255,255,0.10)', border: '1px solid rgba(255,255,255,0.16)' }
        : { color: '#64748b', background: 'rgba(255,255,255,0.75)', border: '1px solid rgba(15,23,42,0.08)' }}>
      v{VERSI}
    </span>
  );
}
