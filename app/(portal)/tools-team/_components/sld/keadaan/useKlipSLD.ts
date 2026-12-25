
import { useRef, useCallback, type SetStateAction, type RefObject } from 'react';
import { type Klip, salinObjek, klipKosong, tempelKlip } from '@/lib/sld/pilih';
import { type Titik, MAKS_PERANGKAT, MAKS_TEKS, type DokSLD } from '@/lib/sld/tipe';
import { geserUlang } from '@/lib/sld/sambung-cepat';
export const KUNCI_KLIP = 'tools-team-sld-klip';

export interface KlipSLDParams {
  dokRef: RefObject<DokSLD>;
  terpilihRef: RefObject<string[]>;
  setDok: (f: SetStateAction<DokSLD>) => void;
  pilihBanyak: (ids: string[], mentah?: boolean) => void;
}

export function useKlipSLD({ dokRef, terpilihRef, setDok, pilihBanyak }: KlipSLDParams) {
  const klip = useRef<Klip | null>(null);
  const salin = useCallback(() => {
    const k = salinObjek(dokRef.current, terpilihRef.current);
    if (klipKosong(k)) return false;
    klip.current = k;
    try { localStorage.setItem(KUNCI_KLIP, JSON.stringify({ ...k, perangkat: k.perangkat.map(p => ({ ...p, gambar: undefined })) })); } catch {  }
    return true;
  }, [dokRef, terpilihRef]);
  const tempel = useCallback(() => {
    let k = klip.current;
    if (!k) { try { k = JSON.parse(localStorage.getItem(KUNCI_KLIP) ?? 'null') as Klip | null; } catch { k = null; } }
    if (!k || klipKosong(k)) return false;
    const h = tempelKlip(dokRef.current, { perangkat: k.perangkat ?? [], kabel: k.kabel ?? [], teks: k.teks ?? [], zona: k.zona ?? [], garis: k.garis ?? [] });
    setDok(h.dok); dokRef.current = h.dok; pilihBanyak(h.ids);
    return true;
  }, [dokRef, setDok, pilihBanyak]);
  const ulangDup = useRef<{ asal: string[]; salinan: string[] } | null>(null);
  const gandakan = useCallback((ids?: string[], geser?: Titik) => {
    const d = dokRef.current, sumber = ids ?? terpilihRef.current, k = salinObjek(d, sumber);
    if (klipKosong(k)) return null;
    if (d.perangkat.length + k.perangkat.length > MAKS_PERANGKAT || d.teks.length + k.teks.length > MAKS_TEKS) return null;
    const h = tempelKlip(d, k, geser ?? geserUlang(d, ulangDup.current, sumber));
    ulangDup.current = { asal: [...k.perangkat, ...k.teks, ...k.zona, ...(k.garis ?? [])].map(o => o.id), salinan: h.ids };
    setDok(h.dok); dokRef.current = h.dok; pilihBanyak(h.ids);
    return h;
  }, [dokRef, terpilihRef, setDok, pilihBanyak]);

  return { salin, tempel, gandakan };
}
