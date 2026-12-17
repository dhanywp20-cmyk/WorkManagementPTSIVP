'use client';
import { useEffect, useRef } from 'react';

export function useSegarkanSaatKembali(muat: () => void, jedaMs = 60_000) {
  const muatRef = useRef(muat), terakhir = useRef(0);
  useEffect(() => { muatRef.current = muat; });
  useEffect(() => {
    terakhir.current = Date.now();
    const cek = () => {
      if (document.visibilityState !== 'visible' || Date.now() - terakhir.current < jedaMs) return;
      terakhir.current = Date.now();
      muatRef.current();
    };
    document.addEventListener('visibilitychange', cek);
    return () => document.removeEventListener('visibilitychange', cek);
  }, [jedaMs]);
}
