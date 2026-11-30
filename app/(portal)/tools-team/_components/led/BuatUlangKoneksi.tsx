'use client';
import { useEffect, useRef } from 'react';
import { sidikKoneksi } from './koneksi/teks';
import { useEksporLED } from './useEksporLED';
import { useKeadaanLED } from './useKeadaanLED';

export default function BuatUlangKoneksi({ data, sidik, onHasil }: { data: unknown; sidik: string; onHasil: (svg: string) => void }) {
  const K = useKeadaanLED({});
  const E = useEksporLED(K);
  const tahap = useRef<'awal' | 'tunggu' | 'selesai'>('awal');
  useEffect(() => {
    if (tahap.current === 'awal') {
      tahap.current = 'tunggu';
      K.terapkan(data as Parameters<typeof K.terapkan>[0]);
      return;
    }
    if (tahap.current !== 'tunggu' || sidikKoneksi(K.layarKoneksi, K.pisahKartu) !== sidik) return;
    tahap.current = 'selesai';
    onHasil(E.svgKoneksi());
  });
  return null;
}
