'use client';
import { HURUF_GAMBAR } from '@/lib/dokumen/muat-gambar';
import type { ItemRak } from '@/lib/av/audio/audio-jaringan';

const HURUF = HURUF_GAMBAR;
const TINGGI_U = 13, LEBAR = 230, REL = 22, ATAS = 12;
const WARNA = ['#1e3a8a', '#0f766e', '#7c2d12', '#4c1d95', '#334155', '#155e75', '#713f12'];

interface Slot { jenis: 'perangkat' | 'vent'; nama: string; u: number; warna: string }

export function susunRak(item: ItemRak[], ventilasi: boolean): Slot[] {
  const hasil: Slot[] = [];
  item.forEach((x, i) => {
    for (let k = 0; k < Math.max(0, x.jumlah); k++) {
      hasil.push({ jenis: 'perangkat', nama: x.jumlah > 1 ? `${x.nama} (${k + 1})` : x.nama, u: Math.max(1, x.u), warna: WARNA[i % WARNA.length] });
      if (ventilasi && x.watt >= 150) hasil.push({ jenis: 'vent', nama: 'Vent panel', u: 1, warna: '#cbd5e1' });
    }
  });
  return hasil;
}

export function ElevasiRak({ item, ventilasi, rakU }: { item: ItemRak[]; ventilasi: boolean; rakU: number | null }) {
  const slot = susunRak(item, ventilasi);
  const terpakai = slot.reduce((n, s) => n + s.u, 0);
  const U = rakU ?? Math.max(terpakai, 42);
  const W = LEBAR + REL * 2 + 8, H = ATAS * 2 + U * TINGGI_U;
  const posisi = slot.reduce<number[]>((a, x, i) => [...a, i ? a[i - 1] + slot[i - 1].u : 0], []);
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="mx-auto block h-auto w-full max-w-[300px]" role="img" aria-label={`Elevasi rak ${U}U`} data-gambar-av="rak" fontFamily={HURUF}>
      <rect x={4} y={ATAS - 4} width={W - 8} height={U * TINGGI_U + 8} rx={4} fill="#0f172a" />
      <rect x={4 + REL} y={ATAS} width={LEBAR} height={U * TINGGI_U} fill="#f8fafc" />
      {Array.from({ length: U }, (_, i) => {
        const y = ATAS + i * TINGGI_U;
        return (
          <g key={i}>
            <text x={4 + REL / 2} y={y + TINGGI_U / 2 + 3.5} textAnchor="middle" fontSize={8} fill="#94a3b8">{U - i}</text>
            <line x1={4 + REL} x2={4 + REL + LEBAR} y1={y} y2={y} stroke="#e2e8f0" strokeWidth={0.6} />
          </g>
        );
      })}
      {slot.map((s, i) => {
        if (posisi[i] + s.u > U) return null;
        const y = ATAS + posisi[i] * TINGGI_U, h = s.u * TINGGI_U;
        return s.jenis === 'vent' ? (
          <g key={i}>
            <rect x={4 + REL + 1} y={y + 0.8} width={LEBAR - 2} height={h - 1.6} rx={1.5} fill="#e2e8f0" />
            {Array.from({ length: 14 }, (_, k) => <rect key={k} x={4 + REL + 40 + k * 11} y={y + 4} width={6} height={h - 8} rx={1} fill="#94a3b8" />)}
          </g>
        ) : (
          <g key={i}>
            <rect x={4 + REL + 1} y={y + 0.8} width={LEBAR - 2} height={h - 1.6} rx={2} fill={s.warna} />
            <circle cx={4 + REL + 8} cy={y + h / 2} r={1.6} fill="#ffffff" opacity={0.6} />
            <text x={4 + REL + 16} y={y + h / 2 + 3.5} fontSize={9} fontWeight={600} fill="#ffffff">{s.nama.length > 34 ? `${s.nama.slice(0, 33)}…` : s.nama}</text>
            <text x={4 + REL + LEBAR - 6} y={y + h / 2 + 3.5} textAnchor="end" fontSize={8.5} fill="#ffffff" opacity={0.8}>{s.u}U</text>
          </g>
        );
      })}
    </svg>
  );
}
