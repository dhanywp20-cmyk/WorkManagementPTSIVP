'use client';

import { useState, useEffect, type Dispatch, type SetStateAction } from 'react';
import { type Titik, MAKS_TITIK_JALUR, type Perangkat, type DokSLD } from '@/lib/sld/tipe';
import { kotakTampak, ortogonal, ruteManual } from '@/lib/sld/gambar/geometri';
import { snap, tepiMenghadap } from './KanvasBantu';
import type { Alat } from '../useKeadaanSLD';
import type { KeadaanSLD } from '../useKeadaanSLD';

export interface GambarKabelParams {
  alat: Alat;
  spasi: boolean;
  setAlat: Dispatch<SetStateAction<Alat>>;
  dok: DokSLD;
  titik: (e: { clientX: number; clientY: number; }) => Titik;
  perangkatDi: (t: Titik) => Perangkat | undefined;
  a: KeadaanSLD;
}

export function useGambarKabel({ alat, spasi, setAlat, dok, titik, perangkatDi, a }: GambarKabelParams) {
  const [gambar, setGambar] = useState<{ dari: string | null; titik: Titik[] }>({ dari: null, titik: [] });
  const [kursor, setKursor] = useState<Titik | null>(null);
  const modeGambar = alat === 'garis';
  const gambarAktif = modeGambar && !spasi;
  const [modeLalu, setModeLalu] = useState(modeGambar);
  if (modeLalu !== modeGambar) { setModeLalu(modeGambar); setGambar({ dari: null, titik: [] }); setKursor(null); }
  useEffect(() => {
    if (alat === 'pilih') return;
    const tekan = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement | null;
      if (el && (el.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(el.tagName))) return;
      if (e.key === 'Escape') { e.preventDefault(); setAlat('pilih'); }
      else if (modeGambar && (e.key === 'Backspace' || e.key === 'Delete')) {
        e.preventDefault();
        setGambar(g => (g.titik.length ? { ...g, titik: g.titik.slice(0, -1) } : { dari: null, titik: [] }));
      }
    };
    window.addEventListener('keydown', tekan);
    return () => window.removeEventListener('keydown', tekan);
  }, [alat, modeGambar, setAlat]);
  const asalGambar = gambar.dari ? dok.perangkat.find(p => p.id === gambar.dari) : undefined;
  const titikGambar = (t: Titik, bebas: boolean): Titik => {
    const s = { x: snap(t.x), y: snap(t.y) };
    if (bebas) return s;
    const lalu = gambar.titik[gambar.titik.length - 1];
    if (lalu) return Math.abs(s.x - lalu.x) >= Math.abs(s.y - lalu.y) ? { x: s.x, y: lalu.y } : { x: lalu.x, y: s.y };
    if (asalGambar) {
      const k = kotakTampak(asalGambar);
      if (s.y >= k.y && s.y <= k.y + k.h) return { x: s.x, y: snap(k.y + k.h / 2) };
      if (s.x >= k.x && s.x <= k.x + k.w) return { x: snap(k.x + k.w / 2), y: s.y };
    }
    return s;
  };
  const klikGambar = (e: React.PointerEvent) => {
    e.stopPropagation(); e.preventDefault();
    if (e.button === 2) { setGambar(g => (g.titik.length ? { ...g, titik: g.titik.slice(0, -1) } : { dari: null, titik: [] })); return; }
    const t = titik(e), p = perangkatDi(t);
    if (!gambar.dari) { if (p) setGambar({ dari: p.id, titik: [] }); return; }
    if (p && p.id !== gambar.dari) {
      a.hubungkan(gambar.dari, p.id, gambar.titik.length ? gambar.titik : undefined, true);
      setGambar({ dari: e.shiftKey ? gambar.dari : e.ctrlKey || e.metaKey ? p.id : null, titik: [] });
      return;
    }
    if (p && !gambar.titik.length) return;
    if (gambar.titik.length >= MAKS_TITIK_JALUR) return;
    setGambar(g => ({ ...g, titik: [...g.titik, titikGambar(t, e.shiftKey)] }));
  };
  const tujuanGambar = modeGambar && gambar.dari && kursor ? perangkatDi(kursor) : undefined;
  const keTujuan = tujuanGambar && tujuanGambar.id !== gambar.dari ? tujuanGambar : undefined;
  const pratinjau = (() => {
    if (!modeGambar || !asalGambar || !kursor) return null;
    const tengahJalur = keTujuan ? gambar.titik : [...gambar.titik, titikGambar(kursor, false)];
    const kA = kotakTampak(asalGambar), kB = keTujuan ? kotakTampak(keTujuan) : null;
    const n = tengahJalur.length;
    const awal = tepiMenghadap(kA, tengahJalur[0] ?? (kB ? { x: kB.x + kB.w / 2, y: kB.y + kB.h / 2 } : kursor), tengahJalur[1]);
    if (!kB) return ortogonal([awal.t, ...tengahJalur], awal.s);
    const ujung = tepiMenghadap(kB, tengahJalur[n - 1] ?? awal.t, tengahJalur[n - 2]);
    return n ? ruteManual(awal.t, awal.s, tengahJalur, ujung.t, ujung.s) : ortogonal([awal.t, ujung.t], awal.s, ujung.s);
  })();

  return { gambar, kursor, setKursor, modeGambar, gambarAktif, asalGambar, klikGambar, keTujuan, pratinjau };
}
