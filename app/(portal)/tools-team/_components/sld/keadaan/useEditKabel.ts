
import { useCallback, useState, type SetStateAction, type Dispatch } from 'react';
import { type Kabel, type Titik, MAKS_KABEL, type DokSLD } from '@/lib/sld/tipe';
import { kabelBaru, ujungBaru, kabelYatim } from '@/lib/sld/dok';
import { isiPreset, presetKabel } from '@/lib/sld/katalog/preset-kabel';
import type { Pilihan } from './usePilihanSLD';
export const KUNCI_PRESET = 'tools-team-sld-kabel';

export interface EditKabelParams {
  setDok: (f: SetStateAction<DokSLD>) => void;
  setPilih: Dispatch<SetStateAction<Pilihan>>;
}

export function useEditKabel({ setDok, setPilih }: EditKabelParams) {
  const ubahKabel = useCallback((id: string, p: Partial<Kabel>) =>
    setDok(d => ({ ...d, kabel: d.kabel.map(x => (x.id === id ? { ...x, ...p } : x)) })), [setDok]);

  const [presetTerakhir, setPresetTerakhirState] = useState(() => {
    try { return localStorage.getItem(KUNCI_PRESET) ?? 'cat6'; } catch { return 'cat6'; }
  });
  const [kabelBaruId, setKabelBaruId] = useState<string | null>(null);
  const setPresetTerakhir = useCallback((k: string) => {
    setPresetTerakhirState(k);
    try { localStorage.setItem(KUNCI_PRESET, k); } catch {  }
  }, []);
  const hubungkan = useCallback((dari: string, ke: string, jalur?: Titik[], beruntun = false) => {
    if (dari === ke) return;
    const c = { ...kabelBaru(dari, ke, isiPreset(presetKabel(presetTerakhir))), ...(jalur?.length ? { jalur } : {}) };
    setDok(d => (d.kabel.length >= MAKS_KABEL ? d : { ...d, kabel: [...d.kabel, c] }));
    if (beruntun) return;
    setPilih({ jenis: 'k', id: c.id });
    setKabelBaruId(c.id);
  }, [presetTerakhir, setDok, setPilih]);

  const kabelBebas = useCallback(() => {
    const c = { ...kabelBaru('', '', { jenis: 'ac', daya: true, media: 'Kabel listrik 230 VAC' }), dari: { ...ujungBaru(), nama: 'MCB panel listrik' } };
    setDok(d => (d.kabel.length >= MAKS_KABEL ? d : { ...d, kabel: [...d.kabel, c] }));
    setPilih({ jenis: 'k', id: c.id });
  }, [setDok, setPilih]);

  const geserKabel = useCallback((id: string, arah: -1 | 1) => setDok(d => {
    const i = d.kabel.findIndex(c => c.id === id), j = i + arah;
    if (i < 0 || j < 0 || j >= d.kabel.length) return d;
    const kabel = [...d.kabel];
    [kabel[i], kabel[j]] = [kabel[j], kabel[i]];
    return { ...d, kabel };
  }), [setDok]);
  const bersihkanKabelYatim = useCallback(() => setDok(d => { const y = new Set(kabelYatim(d).map(c => c.id)); return { ...d, kabel: d.kabel.filter(c => !y.has(c.id)) }; }), [setDok]);

  return {
    ubahKabel, presetTerakhir, kabelBaruId, setKabelBaruId, setPresetTerakhir, hubungkan, kabelBebas, geserKabel,
    bersihkanKabelYatim,
  };
}
