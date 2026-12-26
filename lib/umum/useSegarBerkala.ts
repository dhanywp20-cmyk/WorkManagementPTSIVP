'use client';

import { useEffect, useState } from 'react';

const JEDA_KEMBALI_MS = 60_000;

export function useSegarBerkala(jedaMs = 180_000): { putaran: number; segarkan: () => void } {
  const [putaran, setPutaran] = useState(0);

  useEffect(() => {
    let jam: ReturnType<typeof setInterval> | null = null;
    let terakhir = Date.now();
    const segar = () => { terakhir = Date.now(); setPutaran(n => n + 1); };
    const mulai = () => { jam ??= setInterval(segar, jedaMs); };
    const henti = () => { if (jam) clearInterval(jam); jam = null; };
    const saatBerubah = () => {
      if (document.visibilityState === 'hidden') { henti(); return; }
      if (Date.now() - terakhir >= JEDA_KEMBALI_MS) segar();
      mulai();
    };
    if (document.visibilityState !== 'hidden') mulai();
    document.addEventListener('visibilitychange', saatBerubah);
    return () => { henti(); document.removeEventListener('visibilitychange', saatBerubah); };
  }, [jedaMs]);

  return { putaran, segarkan: () => setPutaran(n => n + 1) };
}
