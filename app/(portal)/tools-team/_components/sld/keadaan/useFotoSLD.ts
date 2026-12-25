'use client';

import { useState, useCallback, type SetStateAction, type Dispatch } from 'react';
import { idBaru } from '@/lib/sld/dok';
import type { DokSLD } from '@/lib/sld/tipe';
import { type FotoGaleri, simpanGaleri, simpanLogo } from '../foto-lokal';
import type { FotoSiap } from '../kanvas/gambar';

export interface FotoSLDParams {
  setGalatSimpan: Dispatch<SetStateAction<boolean>>;
  setDok: (f: SetStateAction<DokSLD>) => void;
}

export function useFotoSLD({ setGalatSimpan, setDok }: FotoSLDParams) {
  const [galeri, setGaleri] = useState<FotoGaleri[]>([]);
  const [logo, setLogoState] = useState<string | null>(null);

  const tambahGaleri = useCallback((baru: FotoGaleri[]) => setGaleri(g => {
    const ada = new Set(g.map(x => x.gambar));
    const hasil = [...baru.filter(x => !ada.has(x.gambar)), ...g];
    void simpanGaleri(hasil).catch(() => {});
    return hasil;
  }), []);
  const hapusGaleri = useCallback((id: string) => setGaleri(g => {
    const hasil = g.filter(x => x.id !== id);
    void simpanGaleri(hasil).catch(() => {});
    return hasil;
  }), []);
  const setLogo = useCallback((l: string | null) => { setLogoState(l); void simpanLogo(l).catch(() => setGalatSimpan(true)); }, [setGalatSimpan]);

  const pasangFotoKe = useCallback((id: string, f: FotoSiap, nama = 'Foto') => {
    setDok(d => ({ ...d, perangkat: d.perangkat.map(p => (p.id === id
      ? { ...p, gambar: f.dataUrl, rasio: f.rasio, h: Math.max(10, Math.min(80, Math.round((p.w / f.rasio) * 2) / 2)) } : p)) }));
    tambahGaleri([{ id: idBaru('g'), nama, gambar: f.dataUrl, rasio: f.rasio }]);
  }, [tambahGaleri, setDok]);

  return { galeri, setGaleri, logo, setLogoState, tambahGaleri, hapusGaleri, setLogo, pasangFotoKe };
}
