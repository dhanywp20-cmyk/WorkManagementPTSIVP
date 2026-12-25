'use client';

import { useCallback, type SetStateAction, type RefObject, type Dispatch } from 'react';
import {
  areaDok, MAKS_ZONA, type ZonaSLD, type Titik, type GarisBebas, MAKS_GARIS_BEBAS, MAKS_TEKS, type TeksBebas,
  type DokSLD,
} from '@/lib/sld/tipe';
import { zonaBaru, garisBebasBaru, idBaru, teksBaru } from '@/lib/sld/dok';
import type { Pilihan } from './usePilihanSLD';

export interface EditKeteranganParams {
  dokRef: RefObject<DokSLD>;
  setDok: (f: SetStateAction<DokSLD>) => void;
  setPilih: Dispatch<SetStateAction<Pilihan>>;
}

export function useEditKeterangan({ dokRef, setDok, setPilih }: EditKeteranganParams) {
  const tambahZona = useCallback((posisi?: { x: number; y: number }, label?: string, ukuran?: { w: number; h: number }) => {
    const a = areaDok(dokRef.current), z = { ...zonaBaru(posisi?.x ?? a.x + 20, posisi?.y ?? a.y + 15, label), ...ukuran };
    setDok(d => ((d.zona?.length ?? 0) >= MAKS_ZONA ? d : { ...d, zona: [...(d.zona ?? []), z] }));
    setPilih({ jenis: 'z', id: z.id });
  }, [dokRef, setDok, setPilih]);
  const ubahZona = useCallback((id: string, p: Partial<ZonaSLD>) => setDok(d => ({ ...d, zona: (d.zona ?? []).map(z => (z.id === id ? { ...z, ...p } : z)) })), [setDok]);
  const tambahGarisBebas = useCallback((dari: Titik, ke: Titik, gaya?: Partial<GarisBebas>) => {
    const g = { ...garisBebasBaru(dari, ke), ...gaya };
    setDok(d => ((d.garisBebas?.length ?? 0) >= MAKS_GARIS_BEBAS ? d : { ...d, garisBebas: [...(d.garisBebas ?? []), g] }));
    setPilih({ jenis: 'g', id: g.id });
  }, [setDok, setPilih]);
  const ubahGarisBebas = useCallback((id: string, p: Partial<GarisBebas>) => setDok(d => ({ ...d, garisBebas: (d.garisBebas ?? []).map(g => (g.id === id ? { ...g, ...p } : g)) })), [setDok]);

  const tambahTeks = useCallback((posisi?: { x: number; y: number }, isi?: string) => {
    const id = idBaru('t');
    setDok(d => {
      if (d.teks.length >= MAKS_TEKS) return d;
      const a = areaDok(d), n = d.teks.length;
      const t = { ...teksBaru(posisi?.x ?? a.x + a.w / 2 - 10 + (n % 5) * 4, posisi?.y ?? a.y + a.h / 2 + (n % 5) * 4, isi), id };
      return { ...d, teks: [...d.teks, t] };
    });
    setPilih({ jenis: 't', id });
  }, [setDok, setPilih]);
  const ubahTeks = useCallback((id: string, p: Partial<TeksBebas>) => setDok(d => ({ ...d, teks: d.teks.map(t => (t.id === id ? { ...t, ...p } : t)) })), [setDok]);
  const duplikatTeks = useCallback((id: string) => {
    const baru = idBaru('t');
    setDok(d => {
      const t = d.teks.find(x => x.id === id);
      return !t || d.teks.length >= MAKS_TEKS ? d : { ...d, teks: [...d.teks, { ...t, id: baru, x: t.x + 6, y: t.y + 6 }] };
    });
    setPilih({ jenis: 't', id: baru });
  }, [setDok, setPilih]);

  return { tambahZona, ubahZona, tambahGarisBebas, ubahGarisBebas, tambahTeks, ubahTeks, duplikatTeks };
}
