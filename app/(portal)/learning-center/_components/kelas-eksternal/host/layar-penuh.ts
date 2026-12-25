import { useState, useEffect } from 'react';

export const LEBAR = 1280;

export const TINGGI = 720;

export function useSkala() {
  const [skala, setSkala] = useState<number | null>(null);
  useEffect(() => {
    const hitung = () => {
      const w = window.innerWidth, h = window.innerHeight;
      setSkala(w > h ? Math.min(w / LEBAR, h / TINGGI) : null);
    };
    hitung();
    window.addEventListener('resize', hitung);
    return () => window.removeEventListener('resize', hitung);
  }, []);
  return skala;
}

export function keluarLayarPenuh() {
  if (typeof document !== 'undefined' && document.fullscreenElement) void document.exitFullscreen().catch(() => {});
}

export function masukLayarPenuh() {
  if (typeof document !== 'undefined' && !document.fullscreenElement) void document.documentElement.requestFullscreen?.().catch(() => {});
}
