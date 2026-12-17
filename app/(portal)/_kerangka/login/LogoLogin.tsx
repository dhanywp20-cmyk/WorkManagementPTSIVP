'use client';
import { useState } from 'react';

export function LogoLogin({ url, nama }: { url: string; nama: string }) {
  const [gagal, setGagal] = useState('');
  if (!url || url === '-' || gagal === url) return null;
  // eslint-disable-next-line @next/next/no-img-element
  const gambar = <img src={url} alt={nama} decoding="async" onError={() => setGagal(url)} />;
  return <span className="lm-logo">{gambar}</span>;
}
