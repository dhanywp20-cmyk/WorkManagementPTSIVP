
import { useState, useMemo, useRef, useCallback, type SetStateAction, type RefObject, type Dispatch } from 'react';
import { perluasGrup, kelompokkan, pisahkan, aturKunci } from '@/lib/sld/kelompok';
import { geserObjek, hapusObjek, type Rata, ratakan, urutkan, samakanUkuran } from '@/lib/sld/pilih';
import type { DokSLD } from '@/lib/sld/tipe';
export type Pilihan = { jenis: 'p' | 'k' | 't' | 'z' | 'g'; id: string } | null;

export interface PilihanSLDParams {
  pilih: Pilihan;
  dokRef: RefObject<DokSLD>;
  setPilih: Dispatch<SetStateAction<Pilihan>>;
  setDok: (f: SetStateAction<DokSLD>) => void;
}

export function usePilihanSLD({ pilih, dokRef, setPilih, setDok }: PilihanSLDParams) {
  const [grup, setGrup] = useState<{ utama: string | null; ids: string[] }>({ utama: null, ids: [] });

  const terpilih = useMemo(() => (grup.utama === (pilih?.id ?? null) && grup.ids.length ? grup.ids : pilih ? [pilih.id] : []), [grup, pilih]);
  const terpilihRef = useRef(terpilih);
  const pilihRef = useRef(pilih);
  const jenisDari = useCallback((id: string): Pilihan => {
    const d = dokRef.current;
    if (d.perangkat.some(p => p.id === id)) return { jenis: 'p', id };
    if (d.teks.some(t => t.id === id)) return { jenis: 't', id };
    if ((d.zona ?? []).some(z => z.id === id)) return { jenis: 'z', id };
    if ((d.garisBebas ?? []).some(g => g.id === id)) return { jenis: 'g', id };
    return d.kabel.some(c => c.id === id) ? { jenis: 'k', id } : null;
  }, [dokRef]);
  const pilihBanyak = useCallback((ids: string[], mentah = false) => {
    const unik = [...new Set(mentah ? ids : perluasGrup(dokRef.current, ids))];
    if (unik.length === 1) { setPilih(jenisDari(unik[0])); setGrup({ utama: null, ids: [] }); return; }
    setPilih(null); setGrup({ utama: null, ids: unik });
  }, [dokRef, jenisDari, setPilih]);
  const togglePilih = useCallback((id: string) => {
    const kini = terpilihRef.current;
    const anggota = perluasGrup(dokRef.current, [id]);
    pilihBanyak(kini.includes(id) ? kini.filter(x => !anggota.includes(x)) : [...kini, ...anggota], true);
  }, [dokRef, pilihBanyak]);
  const kelompokkanTerpilih = useCallback((gabung: boolean) => setDok(d => (gabung ? kelompokkan(d, terpilihRef.current) : pisahkan(d, terpilihRef.current))), [setDok]);
  const kunciTerpilih = useCallback((v: boolean) => setDok(d => aturKunci(d, terpilihRef.current, v)), [setDok]);
  const geserGrup = useCallback((awal: Map<string, { x: number; y: number }>, dx: number, dy: number) => setDok(d => geserObjek(d, awal, dx, dy)), [setDok]);
  const hapusTerpilih = useCallback(() => {
    const ids = terpilihRef.current;
    if (!ids.length) return;
    setDok(d => hapusObjek(d, ids)); setPilih(null); setGrup({ utama: null, ids: [] });
  }, [setDok, setPilih]);
  const ratakanTerpilih = useCallback((cara: Rata) => setDok(d => ratakan(d, terpilihRef.current, cara)), [setDok]);
  const urutkanTerpilih = useCallback((arah: 'depan' | 'belakang') => setDok(d => urutkan(d, terpilihRef.current, arah)), [setDok]);
  const samakanUkuranTerpilih = useCallback((cara: 'w' | 'h' | 'wh') => setDok(d => samakanUkuran(d, terpilihRef.current, pilihRef.current?.id, cara)), [setDok]);

  return {
    setGrup, terpilih, terpilihRef, pilihRef, pilihBanyak, togglePilih, kelompokkanTerpilih, kunciTerpilih,
    geserGrup, hapusTerpilih, ratakanTerpilih, urutkanTerpilih, samakanUkuranTerpilih,
  };
}
