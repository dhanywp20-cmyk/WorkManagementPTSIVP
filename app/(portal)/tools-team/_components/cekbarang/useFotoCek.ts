'use client';
import { useCallback, useEffect, useRef, useState } from 'react';
import { kecilkanFoto, kosongkanSemuaFoto, MAKS_FOTO, muatSemuaFoto, pangkasFoto, type PetaFotoCek, simpanFotoItem } from './foto-cek';

const GAGAL_SIMPAN = 'Foto gagal disimpan di perangkat ini - memori browser mungkin penuh. Hapus beberapa foto lalu coba lagi.';

export function useFotoCek(idItem: string[], onGalat: (t: string) => void) {
  const [foto, setFoto] = useState<PetaFotoCek>({});
  const [siap, setSiap] = useState(false);
  const peta = useRef<PetaFotoCek>({});
  const galat = useRef(onGalat);
  useEffect(() => { galat.current = onGalat; }, [onGalat]);

  useEffect(() => {
    let hidup = true;
    muatSemuaFoto()
      .then(p => { if (!hidup) return; peta.current = { ...p, ...peta.current }; setFoto(peta.current); })
      .catch(() => undefined)
      .finally(() => { if (hidup) setSiap(true); });
    return () => { hidup = false; };
  }, []);

  useEffect(() => {
    if (!siap) return;
    const t = setTimeout(() => {
      const sisa = new Set(idItem);
      const buang = Object.keys(peta.current).filter(k => !sisa.has(k));
      if (!buang.length) return;
      const baru = { ...peta.current };
      for (const k of buang) delete baru[k];
      peta.current = baru;
      setFoto(baru);
      void pangkasFoto(sisa).catch(() => undefined);
    }, 1500);
    return () => clearTimeout(t);
  }, [idItem, siap]);

  const tulis = useCallback((id: string, daftar: string[]) => {
    const baru = { ...peta.current };
    if (daftar.length) baru[id] = daftar; else delete baru[id];
    peta.current = baru;
    setFoto(baru);
    simpanFotoItem(id, daftar).catch(() => galat.current(GAGAL_SIMPAN));
  }, []);

  const tambah = useCallback(async (id: string, berkas: File[]) => {
    const slot = MAKS_FOTO - (peta.current[id]?.length ?? 0);
    if (slot <= 0) { galat.current(`Maksimal ${MAKS_FOTO} foto per barang - hapus salah satu terlebih dahulu.`); return; }
    try {
      const baru = await Promise.all(berkas.slice(0, slot).map(kecilkanFoto));
      tulis(id, [...(peta.current[id] ?? []), ...baru].slice(0, MAKS_FOTO));
      if (berkas.length > slot) galat.current(`Hanya ${slot} foto yang ditambahkan - maksimal ${MAKS_FOTO} foto per barang.`);
    } catch (e) { galat.current(e instanceof Error ? e.message : 'Foto gagal diproses.'); }
  }, [tulis]);

  const hapus = useCallback((id: string, i: number) => tulis(id, (peta.current[id] ?? []).filter((_, j) => j !== i)), [tulis]);

  const kosongkan = useCallback(() => {
    peta.current = {};
    setFoto({});
    void kosongkanSemuaFoto().catch(() => undefined);
  }, []);

  return { foto, tambah, hapus, kosongkan };
}
