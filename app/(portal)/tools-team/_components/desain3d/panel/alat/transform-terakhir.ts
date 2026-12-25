'use client';
import { useEffect, useRef } from 'react';
import { type Benda, deteksiTransformasi, type Transformasi } from '../../inti';

let terakhir: Transformasi | null = null;
let salinAsal = new Map<string, string>();
let abaikan = false;
let periksaTertunda: (() => void) | null = null;

export const abaikanPerubahanBerikut = () => { abaikan = true; };
export function transformasiTerakhir(): Transformasi | null {
  periksaTertunda?.();
  return terakhir;
}
export function catatSalinan(asal: readonly Benda[], baru: readonly Benda[], t: Transformasi | null) {
  salinAsal = new Map(baru.map((b, i) => [b.id, asal[i]?.id ?? '']));
  if (t) terakhir = { ...t, salin: true };
}

export function usePantauTransformasi(benda: Benda[]) {
  const potret = useRef(benda);
  useEffect(() => {
    let selesai = false;
    const periksa = () => {
      if (selesai) return;
      selesai = true; periksaTertunda = null;
      const lama = potret.current; potret.current = benda;
      if (abaikan) { abaikan = false; return; }
      if (lama === benda || lama.length !== benda.length) return;
      const pa = new Map(lama.map(b => [b.id, b])), kini = new Map(benda.map(b => [b.id, b]));
      if (benda.some(b => !pa.has(b.id))) return;
      const berubah = benda.filter(b => pa.get(b.id) !== b);
      if (!berubah.length) return;
      const asal = berubah.map(b => kini.get(salinAsal.get(b.id) ?? ''));
      if (asal.every(Boolean)) {
        const t = deteksiTransformasi(berubah.map((b, i) => [asal[i]!, b] as const));
        if (t) { terakhir = { ...t, salin: true }; return; }
      }
      const t = deteksiTransformasi(berubah.map(b => [pa.get(b.id)!, b] as const));
      if (t) { terakhir = { ...t, salin: false }; salinAsal = new Map(); }
    };
    periksaTertunda = periksa;
    const id = setTimeout(periksa, 350);
    return () => { clearTimeout(id); if (periksaTertunda === periksa) periksaTertunda = null; };
  }, [benda]);
}
