'use client';

import { useCallback, type SetStateAction, type Dispatch, type RefObject } from 'react';
import type { IsiBoqItem, DokSLD } from '@/lib/sld/tipe';
import {
  dokRuang, gabungRuang, tambahRuang, jumlahRuang, duplikatRuang, hapusRuang, namaiRuang,
} from '@/lib/sld/ruang';
import type { Pilihan } from './usePilihanSLD';

export interface RuangSLDParams {
  setProyek: Dispatch<SetStateAction<DokSLD>>;
  ruangRef: RefObject<number>;
  setRuangAktifState: Dispatch<SetStateAction<number>>;
  setPilih: Dispatch<SetStateAction<Pilihan>>;
  proyekRef: RefObject<DokSLD>;
}

export function useRuangSLD({ setProyek, ruangRef, setRuangAktifState, setPilih, proyekRef }: RuangSLDParams) {
  const ubahBoq = useCallback((ruang: number, kunci: string, isi: IsiBoqItem) => setProyek(p => {
    const r = dokRuang(p, ruang);
    return gabungRuang(p, ruang, { ...r, boq: { ...r.boq, [kunci]: { ...r.boq?.[kunci], ...isi } } });
  }), [setProyek]);
  const pilihRuang = useCallback((i: number) => { ruangRef.current = i; setRuangAktifState(i); setPilih(null); }, [ruangRef, setPilih, setRuangAktifState]);
  const tambahRuangBaru = useCallback(() => {
    const p = proyekRef.current, baru = tambahRuang(p);
    if (baru === p) return;
    setProyek(baru);
    pilihRuang(jumlahRuang(baru) - 1);
  }, [pilihRuang, proyekRef, setProyek]);
  const duplikatRuangKe = useCallback((i: number) => {
    const p = proyekRef.current, baru = duplikatRuang(p, i);
    if (baru === p) return;
    setProyek(baru);
    pilihRuang(jumlahRuang(baru) - 1);
  }, [pilihRuang, proyekRef, setProyek]);
  const hapusRuangKe = useCallback((i: number) => {
    const baru = hapusRuang(proyekRef.current, i), aktif = ruangRef.current;
    setProyek(baru);
    pilihRuang(Math.max(0, Math.min(jumlahRuang(baru) - 1, aktif > i ? aktif - 1 : aktif === i ? i - 1 : aktif)));
  }, [pilihRuang, proyekRef, ruangRef, setProyek]);
  const namaiRuangKe = useCallback((i: number, nama: string) => setProyek(p => namaiRuang(p, i, nama)), [setProyek]);

  return { ubahBoq, pilihRuang, tambahRuangBaru, duplikatRuangKe, hapusRuangKe, namaiRuangKe };
}
