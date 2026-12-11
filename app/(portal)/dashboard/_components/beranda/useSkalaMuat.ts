'use client';
import { useLayoutEffect, useRef, useState, type RefObject } from 'react';

const LEBAR_MIN = 1024;
const BATAS_UBAH = 8;
const RUANG_BAWAH = 8;

export interface OpsiSkalaMuat {
  min?: number;
  tinggiMin?: number;
  sasaran?: (wadah: HTMLElement) => HTMLElement | null;
}

export function useSkalaMuat(
  aktif: boolean,
  akar: RefObject<HTMLElement | null>,
  kepala: RefObject<HTMLElement | null>,
  isi: RefObject<HTMLElement | null>,
  { min = 0.7, tinggiMin = 600, sasaran }: OpsiSkalaMuat = {},
) {
  const [skala, setSkala] = useState(1);
  const skalaRef = useRef(1);

  useLayoutEffect(() => {
    const el = akar.current, wadah = isi.current;
    if (!aktif || !el || !wadah) return;
    let bingkai = 0, ukuranLalu = '', ubah = 0;
    const tinggiIsi = (s: number) => {
      if (!sasaran) return wadah.getBoundingClientRect().height;
      const t = sasaran(wadah);
      return t ? t.getBoundingClientRect().bottom - wadah.getBoundingClientRect().top + RUANG_BAWAH * s : 0;
    };
    const hitung = () => {
      bingkai = 0;
      const ukuran = `${window.innerWidth}x${window.innerHeight}x${el.clientHeight}`;
      if (ukuran !== ukuranLalu) { ukuranLalu = ukuran; ubah = 0; }
      const s = skalaRef.current;
      let baru = 1;
      if (window.innerWidth >= LEBAR_MIN && window.innerHeight >= tinggiMin) {
        const sedia = el.clientHeight - (kepala.current?.offsetHeight ?? 0) - 2;
        const tinggi = tinggiIsi(s);
        if (sedia > 0 && tinggi > 0) baru = Math.min(1, Math.max(min, s * sedia / tinggi));
      }
      baru = Math.floor(baru * 1000) / 1000;
      if (Math.abs(baru - s) < 0.004 || ubah >= BATAS_UBAH) return;
      ubah += 1;
      skalaRef.current = baru;
      setSkala(baru);
    };
    const jadwal = () => { if (!bingkai) bingkai = requestAnimationFrame(hitung); };
    const ro = new ResizeObserver(jadwal);
    ro.observe(el);
    ro.observe(wadah);
    window.addEventListener('resize', jadwal);
    jadwal();
    return () => {
      ro.disconnect();
      window.removeEventListener('resize', jadwal);
      if (bingkai) cancelAnimationFrame(bingkai);
      skalaRef.current = 1;
      setSkala(1);
    };
  }, [aktif, akar, kepala, isi, min, tinggiMin, sasaran]);

  return aktif ? skala : 1;
}
