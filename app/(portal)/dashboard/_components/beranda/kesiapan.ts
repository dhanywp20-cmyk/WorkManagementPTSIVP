'use client';

import { createContext, useCallback, useContext, useEffect, useId, useMemo, useRef, useState } from 'react';

const TENANG_MS = 100;
const BATAS_MS = 6000;

export interface GerbangData {
  siap: boolean;
  catat: (kunci: string, memuat: boolean) => void;
}

export const KonteksGerbang = createContext<GerbangData>({ siap: true, catat: () => undefined });

export function useTungguData(memuat: boolean, kunci?: string): void {
  const { catat } = useContext(KonteksGerbang);
  const id = useId();
  const nama = kunci ?? id;
  useEffect(() => {
    catat(nama, memuat);
    return () => catat(nama, false);
  }, [catat, nama, memuat]);
}

export function useGerbangData(awal: readonly string[], ukuran: number) {
  const menunggu = useRef(new Set(awal));
  const jam = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [siap, setSiap] = useState(false);
  const [pertama, setPertama] = useState(true);

  const periksa = useCallback(() => {
    if (jam.current) clearTimeout(jam.current);
    jam.current = setTimeout(() => { if (menunggu.current.size === 0) setSiap(true); }, TENANG_MS);
  }, []);
  const catat = useCallback((kunci: string, memuat: boolean) => {
    if (memuat) menunggu.current.add(kunci); else menunggu.current.delete(kunci);
    periksa();
  }, [periksa]);
  const tutup = useCallback((kunci: string) => { menunggu.current.add(kunci); setPertama(false); setSiap(false); }, []);
  const buka = useCallback(() => setSiap(true), []);

  useEffect(() => { periksa(); }, [ukuran, periksa]);
  useEffect(() => {
    if (siap) return;
    const batas = setTimeout(() => setSiap(true), BATAS_MS);
    return () => clearTimeout(batas);
  }, [siap]);
  useEffect(() => () => { if (jam.current) clearTimeout(jam.current); }, []);

  const gerbang = useMemo<GerbangData>(() => ({ siap, catat }), [siap, catat]);
  return { gerbang, pertama, tutup, buka };
}
