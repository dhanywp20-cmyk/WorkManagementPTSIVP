'use client';
import { useRekamTersimpan } from './isiCetak';
import type { KeadaanDesain } from '../useKeadaanDesain';

export type IsiFoto = { produk: boolean; ukuran: boolean; sinar: boolean; ketSinar: boolean; analisis: boolean };
export const ISI_FOTO_AWAL: IsiFoto = { produk: true, ukuran: false, sinar: true, ketSinar: false, analisis: false };
export const FOTO_LENGKAP: IsiFoto = { produk: true, ukuran: true, sinar: true, ketSinar: true, analisis: true };
export const PILIHAN_ISI_FOTO: [keyof IsiFoto, string, string][] = [
  ['produk', 'Label produk', 'Nama perangkat di foto 3D'],
  ['ukuran', 'Ukuran & jarak', 'Angka ukuran ruang & display, jarak proyektor ke dinding, garis ukur manual'],
  ['sinar', 'Sinar proyektor', 'Kerucut sinar & area gambar proyektor'],
  ['ketSinar', 'Keterangan sinar & blending', 'Jarak lempar, ukuran gambar & lebar blending'],
  ['analisis', 'Analisis', 'Sudut pandang penonton, jangkauan speaker & jalur kabel'],
];
export type SakelarFoto = Pick<KeadaanDesain, 'labelProduk' | 'setLabelProduk' | 'ukur' | 'setUkur' | 'jarakDinding' | 'setJarakDinding' | 'garisUkur' | 'setGarisUkur'
  | 'opsiGambar' | 'setOpsiGambar' | 'sinar' | 'setSinar' | 'teksSinar' | 'setTeksSinar' | 'detailBlending' | 'setDetailBlending' | 'kerucut' | 'setKerucut'
  | 'jangkau' | 'setJangkau' | 'tampilKabel' | 'setTampilKabel' | 'sembunyiTeks' | 'setSembunyiTeks'>;

export const tampilanFoto = (i: IsiFoto) => ({
  labelProduk: i.produk, ukur: i.ukuran, jarakDinding: i.ukuran, garisUkur: i.ukuran, penggaris: i.ukuran, sinar: i.sinar, teksSinar: i.ketSinar,
  detailBlending: i.ketSinar, kerucut: i.analisis, jangkau: i.analisis, tampilKabel: i.analisis, sembunyiTeks: !(i.produk || i.ukuran || i.ketSinar || i.analisis),
});
type Tampilan = ReturnType<typeof tampilanFoto>;

export const tampilanKini = (k: SakelarFoto): Tampilan => ({
  labelProduk: k.labelProduk, ukur: k.ukur, jarakDinding: k.jarakDinding, garisUkur: k.garisUkur, penggaris: k.opsiGambar.penggaris, sinar: k.sinar, teksSinar: k.teksSinar,
  detailBlending: k.detailBlending, kerucut: k.kerucut, jangkau: k.jangkau, tampilKabel: k.tampilKabel, sembunyiTeks: k.sembunyiTeks,
});

export function terapkanTampilan(k: SakelarFoto, dari: Tampilan, ke: Tampilan) {
  const atur: Record<keyof Tampilan, (v: boolean) => void> = {
    labelProduk: k.setLabelProduk, ukur: k.setUkur, jarakDinding: k.setJarakDinding, garisUkur: k.setGarisUkur, penggaris: v => k.setOpsiGambar({ penggaris: v }),
    sinar: k.setSinar, teksSinar: k.setTeksSinar, detailBlending: k.setDetailBlending, kerucut: k.setKerucut, jangkau: k.setJangkau, tampilKabel: k.setTampilKabel,
    sembunyiTeks: k.setSembunyiTeks,
  };
  for (const kunci of Object.keys(atur) as (keyof Tampilan)[]) if (dari[kunci] !== ke[kunci]) atur[kunci](ke[kunci]);
}

const tunggu = (ms: number) => new Promise<void>(ok => setTimeout(ok, ms));
const bingkai = () => new Promise<void>(ok => requestAnimationFrame(() => ok()));

export function useIsiFoto(K: SakelarFoto) {
  const [isiFoto, setIsiFoto] = useRekamTersimpan('wm_desain3d_isi_foto', ISI_FOTO_AWAL);
  const denganIsiFoto = async <T,>(kerja: () => T | Promise<T>): Promise<T> => {
    const lama = tampilanKini(K), baru = tampilanFoto(isiFoto);
    if ((Object.keys(baru) as (keyof Tampilan)[]).every(k => baru[k] === lama[k])) return kerja();
    terapkanTampilan(K, lama, baru);
    await tunggu(420); await bingkai(); await bingkai();
    try { return await kerja(); } finally { terapkanTampilan(K, baru, lama); }
  };
  return { isiFoto, setIsiFoto, denganIsiFoto };
}
