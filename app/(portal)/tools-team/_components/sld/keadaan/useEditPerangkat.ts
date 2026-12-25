
import { useCallback, type SetStateAction, type RefObject, type Dispatch } from 'react';
import { type Perangkat, AREA, UKURAN_MIN, MAKS_PERANGKAT, type PosisiLabel, type DokSLD } from '@/lib/sld/tipe';
import { rasioDinding } from '@/lib/sld/gambar/dinding';
import { sudutSah, kotakTampak } from '@/lib/sld/gambar/geometri';
import { type ItemTim, perangkatDariTim } from '@/lib/sld/katalog/tim';
import { cariTemplat } from '@/lib/sld/katalog/inti';
import { idBaru, perangkatBaru } from '@/lib/sld/dok';
import type { Pilihan } from './usePilihanSLD';
export const TEKS_DINDING = ['nama', 'model', 'ket', 'subGambar', 'ikon'];

export interface EditPerangkatParams {
  setDok: (f: SetStateAction<DokSLD>) => void;
  dokRef: RefObject<DokSLD>;
  setPilih: Dispatch<SetStateAction<Pilihan>>;
}

export function useEditPerangkat({ setDok, dokRef, setPilih }: EditPerangkatParams) {
  const ubahPerangkat = useCallback((id: string, p: Partial<Perangkat>) =>
    setDok(d => ({ ...d, perangkat: d.perangkat.map(x => {
      if (x.id !== id) return x;
      const baru = { ...x, ...p };
      const rd = !baru.gambar && !baru.foto && TEKS_DINDING.some(k => k in p) ? rasioDinding(baru.ikon, baru) : null;
      return rd && p.h === undefined ? { ...baru, h: Math.round(Math.min(AREA.h, Math.max(UKURAN_MIN.h, baru.w / rd)) * 2) / 2 } : baru;
    }) })), [setDok]);
  const putarPerangkat = useCallback((id: string, delta: number) => setDok(d => ({ ...d, perangkat: d.perangkat.map(x => {
    if (x.id !== id) return x;
    const putar = sudutSah((x.putar ?? 0) + delta) || undefined;
    if (Math.abs(delta) % 180 !== 90) return { ...x, putar };
    const w = Math.max(UKURAN_MIN.w, x.h), h = Math.max(UKURAN_MIN.h, x.w);
    return { ...x, putar, w, h, x: x.x + (x.w - w) / 2, y: x.y + (x.h - h) / 2 };
  }) })), [setDok]);
  const balikPerangkat = useCallback((id: string, sumbu: 'h' | 'v') => setDok(d => ({ ...d, perangkat: d.perangkat.map(x => {
    if (x.id !== id) return x;
    return sumbu === 'h' ? { ...x, balikH: !x.balikH || undefined } : { ...x, balikV: !x.balikV || undefined };
  }) })), [setDok]);

  const tambahObjekTim = useCallback((t: ItemTim) => {
    const n = dokRef.current.perangkat.length;
    if (n >= MAKS_PERANGKAT) return;
    const p = perangkatDariTim(t, AREA.x + 20 + (n % 6) * 60, AREA.y + 15 + (Math.floor(n / 6) % 4) * 65);
    setDok(d => (d.perangkat.length >= MAKS_PERANGKAT ? d : { ...d, perangkat: [...d.perangkat, p] }));
    setPilih({ jenis: 'p', id: p.id });
  }, [dokRef, setDok, setPilih]);
  const tambahPerangkat = useCallback((k: string, posisi?: { x: number; y: number }) => {
    const t = cariTemplat(k);
    const id = idBaru('p');
    setDok(d => {
      if (d.perangkat.length >= MAKS_PERANGKAT) return d;
      const n = d.perangkat.length;
      const x = posisi?.x ?? AREA.x + 20 + (n % 6) * 60, y = posisi?.y ?? AREA.y + 15 + (Math.floor(n / 6) % 4) * 65;
      return { ...d, perangkat: [...d.perangkat, { ...perangkatBaru(k, x - (posisi ? t.w / 2 : 0), y - (posisi ? t.h / 2 : 0)), id }] };
    });
    setPilih({ jenis: 'p', id });
  }, [setDok, setPilih]);

  const duplikat = useCallback((id: string) => {
    const baru = idBaru('p');
    setDok(d => {
      const p = d.perangkat.find(x => x.id === id);
      if (!p || d.perangkat.length >= MAKS_PERANGKAT) return d;
      return { ...d, perangkat: [...d.perangkat, { ...p, id: baru, x: p.x + 8, y: p.y + 8 }] };
    });
    setPilih({ jenis: 'p', id: baru });
  }, [setDok, setPilih]);
  const aturLabelDi = useCallback((ids: string[], posisi: PosisiLabel) => setDok(d => ({ ...d, perangkat: d.perangkat.map(p => (ids.includes(p.id) ? { ...p, labelDi: posisi === 'bawah' ? undefined : posisi } : p)) })), [setDok]);
  const aturLebarLabel = useCallback((ids: string[], v: number | 'gambar' | undefined) => setDok(d => ({ ...d, perangkat: d.perangkat.map(p => (ids.includes(p.id)
    ? { ...p, lebarLabel: v === 'gambar' ? Math.max(8, Math.round(kotakTampak(p).w)) : v } : p)) })), [setDok]);
  const aturModel = useCallback((ids: string[], model: string, kategori?: string) => setDok(d => ({ ...d, perangkat: d.perangkat.map(x => {
    if (!ids.includes(x.id)) return x;
    return { ...x, model, ...(kategori !== undefined ? { kategori } : {}) };
  }) })), [setDok]);

  return {
    ubahPerangkat, putarPerangkat, balikPerangkat, tambahObjekTim, tambahPerangkat, duplikat, aturLabelDi,
    aturLebarLabel, aturModel,
  };
}
