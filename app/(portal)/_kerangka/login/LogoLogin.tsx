'use client';
import { useState } from 'react';
import { logoRingan } from '@/lib/merek/gambar';

export function LogoLogin({ url, nama }: { url: string; nama: string }) {
  const [gagal, setGagal] = useState('');
  if (!url || url === '-' || gagal === url) return null;
  // eslint-disable-next-line @next/next/no-img-element
  const gambar = <img ref={el => { if (el?.complete && el.naturalWidth === 0) setGagal(url); }} src={logoRingan(url)} alt={nama}
    width={96} height={96} decoding="async" onError={() => setGagal(url)} />;
  return <span className="lm-logo">{gambar}</span>;
}
