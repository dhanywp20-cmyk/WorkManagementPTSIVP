'use client';
import { useEffect, useRef } from 'react';

export type AlatTujuan = 'sld' | 'cekbarang';

export interface BarangKirim { nama: string; spek?: string; qty: number | string; satuan?: string; kategori?: string; ket?: string }

export interface Titipan { sumber: string; project?: string; barang: BarangKirim[] }

const ACARA = 'tools-team:antar-alat';
const antrean = new Map<AlatTujuan, Titipan>();

export function kirimKeAlat(alat: AlatTujuan, t: Titipan): number {
  const barang = t.barang.filter(b => b.nama.trim() && (typeof b.qty === 'string' || b.qty > 0));
  if (!barang.length) return 0;
  antrean.set(alat, { ...t, barang });
  window.dispatchEvent(new CustomEvent<{ alat: AlatTujuan }>(ACARA, { detail: { alat } }));
  return barang.length;
}

function ambil(alat: AlatTujuan): Titipan | null {
  const t = antrean.get(alat) ?? null;
  antrean.delete(alat);
  return t;
}

export function useTitipan(alat: AlatTujuan, terima: (t: Titipan) => void, siap = true) {
  const fn = useRef(terima);
  useEffect(() => { fn.current = terima; }, [terima]);
  useEffect(() => {
    if (!siap) return;
    const periksa = () => setTimeout(() => { const t = ambil(alat); if (t) fn.current(t); }, 0);
    const awal = periksa();
    const dengar = (e: Event) => { if ((e as CustomEvent<{ alat: AlatTujuan }>).detail?.alat === alat) periksa(); };
    window.addEventListener(ACARA, dengar);
    return () => { clearTimeout(awal); window.removeEventListener(ACARA, dengar); };
  }, [alat, siap]);
}

export function useBukaAlat(buka: (alat: AlatTujuan) => void) {
  const fn = useRef(buka);
  useEffect(() => { fn.current = buka; }, [buka]);
  useEffect(() => {
    const dengar = (e: Event) => { const a = (e as CustomEvent<{ alat: AlatTujuan }>).detail?.alat; if (a) fn.current(a); };
    window.addEventListener(ACARA, dengar);
    return () => window.removeEventListener(ACARA, dengar);
  }, []);
}
