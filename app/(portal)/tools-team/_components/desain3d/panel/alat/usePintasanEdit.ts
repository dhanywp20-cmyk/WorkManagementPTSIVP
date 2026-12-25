'use client';
import { useEffect, useRef } from 'react';
import { type Benda, deteksiTransformasi, idBaru, labelTransformasi, sudutTapak, tampilDi, terapkanTransformasi } from '../../inti';
import { catatSalinan, transformasiTerakhir, usePantauTransformasi } from './transform-terakhir';

const CELAH_DUPLIKAT = 0.1;
const r3 = (v: number) => Math.round(v * 1000) / 1000;
const muatDi = (bs: Benda[], batas: { x: number; z: number }) => bs.every(b => sudutTapak(b).every(([x, z]) => x > -1e-3 && z > -1e-3 && x < batas.x + 1e-3 && z < batas.z + 1e-3));
function geserSamping(semua: Benda[], arah: 1 | -1, batas: { x: number; z: number }): Benda[] {
  if (semua.length === 1) {
    const [b] = semua, a = (b.rot * Math.PI) / 180, geser = arah * (b.w + CELAH_DUPLIKAT);
    return [{ ...b, x: r3(Math.min(batas.x, Math.max(0, b.x + Math.cos(a) * geser))), z: r3(Math.min(batas.z, Math.max(0, b.z - Math.sin(a) * geser))) }];
  }
  const xs = semua.flatMap(x => sudutTapak(x).map(p => p[0])), geser = arah * (Math.max(...xs) - Math.min(...xs) + CELAH_DUPLIKAT);
  return semua.map(b => ({ ...b, x: r3(Math.min(batas.x, Math.max(0, b.x + geser))) }));
}
function keSamping(semua: Benda[], batas: { x: number; z: number }): Benda[] {
  const kanan = geserSamping(semua, 1, batas);
  if (muatDi(kanan, batas)) return kanan;
  const kiri = geserSamping(semua, -1, batas);
  return muatDi(kiri, batas) ? kiri : kanan;
}
import type { AlatDesain } from './daftar-alat';

let papan: Benda[] = [];

export const adaDialogTerbuka = () => [...document.querySelectorAll<HTMLElement>('[role="dialog"]')].some(el => el.offsetParent !== null);
const diIsian = (e: KeyboardEvent) => (e.target as HTMLElement | null)?.closest('input, textarea, select, [contenteditable="true"], [role=dialog]');

export function usePintasanEdit(a: AlatDesain, akar: React.RefObject<HTMLElement | null>) {
  const aRef = useRef(a);
  useEffect(() => { aRef.current = a; });
  usePantauTransformasi(a.K.benda);

  useEffect(() => {
    const tekan = (e: KeyboardEvent) => {
      if (e.defaultPrevented || e.altKey || diIsian(e)) return;
      if (!akar.current || akar.current.offsetParent === null || adaDialogTerbuka()) return;
      const { K, aksi } = aRef.current;
      const { batas, benda, hanyaLihat, pilihLain, sembunyiGolongan, setBenda, setPesan, setPilih, setPilihan, terpilih } = K;
      const k = e.key.toLowerCase(), ctrl = e.ctrlKey || e.metaKey;
      const ids = terpilih ? [terpilih.id, ...pilihLain] : [];
      const dipilih = benda.filter(b => ids.includes(b.id));
      const pilihBaru = (bs: Benda[]) => setPilihan(bs[0]?.id ?? null, bs.slice(1).map(b => b.id));
      const salinBenda = (asal: Benda[], ubah: (b: Benda, i: number) => Benda) => {
        const baru = asal.map((b, i) => ({ ...ubah(b, i), id: idBaru(), terkunci: undefined }));
        asal.forEach((b, i) => aksi.salinGambar(b.id, baru[i].id));
        return baru;
      };

      if (!ctrl && (k === 'delete' || k === 'backspace')) {
        if (hanyaLihat || !dipilih.length) return;
        e.preventDefault();
        const hapus = new Set(dipilih.filter(b => !b.terkunci).map(b => b.id));
        if (!hapus.size) { setPesan('Benda terkunci - buka kunci terlebih dahulu untuk menghapus.'); return; }
        setBenda(bs => bs.filter(b => !hapus.has(b.id))); setPilih(null);
        return;
      }
      if (!ctrl) return;
      if (k === 'a') {
        e.preventDefault();
        const tampil = benda.filter(b => tampilDi(b, sembunyiGolongan));
        setPilihan(tampil[0]?.id ?? null, tampil.slice(1).map(b => b.id));
        return;
      }
      if (k === 'c' || k === 'x') {
        if (!dipilih.length || (window.getSelection()?.toString() ?? '').trim()) return;
        e.preventDefault();
        papan = dipilih.map(b => ({ ...b }));
        if (k === 'x' && !hanyaLihat) {
          const hapus = new Set(dipilih.filter(b => !b.terkunci).map(b => b.id));
          setBenda(bs => bs.filter(b => !hapus.has(b.id))); setPilih(null);
        }
        setPesan(`${papan.length} benda ${k === 'x' ? 'dipotong' : 'disalin'} - Ctrl+V tempel, Ctrl+Shift+V tempel di tempat yang sama.`);
        return;
      }
      if (k === 'v') {
        if (hanyaLihat || !papan.length) return;
        e.preventDefault();
        const geser = e.shiftKey ? 0 : 0.5;
        const baru = salinBenda(papan, b => ({ ...b, x: Math.min(batas.x, b.x + geser), z: Math.min(batas.z, b.z + geser) }));
        catatSalinan(papan, baru, null);
        setBenda(bs => [...bs, ...baru]); pilihBaru(baru);
        return;
      }
      if (k === 'd') {
        if (hanyaLihat || !dipilih.length) return;
        e.preventDefault();
        const t = transformasiTerakhir();
        if (t && !t.salin) {
          const bisa = new Set(dipilih.filter(b => !b.terkunci).map(b => b.id));
          if (!bisa.size) { setPesan('Benda terkunci - buka kunci terlebih dahulu untuk mengulang transformasi.'); return; }
          setBenda(bs => bs.map(b => (bisa.has(b.id) ? terapkanTransformasi(b, t, batas) : b)));
          setPesan(`Ctrl+D mengulang: ${labelTransformasi(t)}.`);
          return;
        }
        const samping = t ? [] : keSamping(dipilih, batas);
        const baru = salinBenda(dipilih, (b, i) => (t ? terapkanTransformasi(b, t, batas) : samping[i]));
        catatSalinan(dipilih, baru, t ?? deteksiTransformasi(dipilih.map((b, i) => [b, { ...baru[i], id: b.id }] as const)));
        setBenda(bs => [...bs, ...baru]); pilihBaru(baru);
        setPesan(t ? `Ctrl+D mengulang: ${labelTransformasi(t)}.`
          : 'Salinan di samping. Geser / putar / skala salinannya, lalu Ctrl+D mengulang jarak, sudut & skala yang sama (seperti Illustrator).');
      }
    };
    window.addEventListener('keydown', tekan);
    return () => window.removeEventListener('keydown', tekan);
  }, [akar]);
}
