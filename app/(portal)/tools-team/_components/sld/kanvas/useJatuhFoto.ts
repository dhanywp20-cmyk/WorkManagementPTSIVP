'use client';

import { useState } from 'react';
import type { Perangkat, Titik, DokSLD } from '@/lib/sld/tipe';
import { kompresGambar } from './gambar';
import type { Pilihan } from '../keadaan/usePilihanSLD';
import type { KeadaanSLD } from '../useKeadaanSLD';

export interface JatuhFotoParams {
  perangkatDi: (t: Titik) => Perangkat | undefined;
  titik: (e: { clientX: number; clientY: number; }) => Titik;
  pilih: Pilihan;
  dok: DokSLD;
  a: KeadaanSLD;
}

export function useJatuhFoto({ perangkatDi, titik, pilih, dok, a }: JatuhFotoParams) {
  const [seretFoto, setSeretFoto] = useState(false);
  const [galatFoto, setGalatFoto] = useState('');
  const jatuhkan = async (e: React.DragEvent) => {
    e.preventDefault(); setSeretFoto(false); setGalatFoto('');
    const f = [...e.dataTransfer.files].find(x => x.type.startsWith('image/'));
    if (!f) return;
    const p = perangkatDi(titik(e)) ?? (pilih?.jenis === 'p' ? dok.perangkat.find(x => x.id === pilih.id) : undefined);
    if (!p) { setGalatFoto('Jatuhkan foto tepat di atas perangkat di diagram.'); return; }
    try { a.pasangFotoKe(p.id, await kompresGambar(f), f.name.replace(/\.[^.]+$/, '')); a.setPilih({ jenis: 'p', id: p.id }); } catch (x) {
      setGalatFoto(x instanceof Error ? x.message : 'Foto gagal dipakai.');
    }
  };

  return { seretFoto, setSeretFoto, galatFoto, jatuhkan };
}
