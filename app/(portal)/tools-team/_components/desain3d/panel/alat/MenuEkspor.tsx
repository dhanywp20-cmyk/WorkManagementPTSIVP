'use client';
import type React from 'react';
import { useState } from 'react';
import {
  Box, Camera, ClipboardCheck, ClipboardCopy, Download, DraftingCompass, FileImage, FileSpreadsheet, Grid2x2, ListChecks, Map as Denah, PanelLeft, Printer, RectangleHorizontal,
} from 'lucide-react';
import { GarisMenu, ItemMenu, JudulMenu, Menu } from '../../../bersama/MenuBilah';
import { ModalChecklistBom } from '../modal/ModalChecklistBom';
import { kirimKeAlat } from '../../../bersama/antar-alat';
import { alatAvBoleh } from '@/lib/lisensi/klien';
import type { AlatDesain } from './daftar-alat';
import { ModalIsiCetak } from '../modal/ModalIsiCetak';

type Item = [React.ElementType, string, string, () => unknown];

export function MenuEkspor({ a }: { a: AlatDesain }) {
  const { namaDesain, setPesan } = a.K;
  const { isiFoto, setIsiFoto, isiBagian, setIsiBagian, bomSekarang, cetak, draftChecklist, jalankanPng, menuPng, pngLembar, ringkasan, setMenuPng, sibukPng, unduhBomExcel, unduhDxf, unduhEmpatTampak, unduhFoto } = a.ekspor;
  const [checklistBuka, setChecklistBuka] = useState(false), [aturCetak, setAturCetak] = useState(false);
  const bukaAturCetak = () => { setMenuPng(false); setAturCetak(true); };
  const salin = async () => {
    try { await navigator.clipboard.writeText(ringkasan()); setPesan('Ringkasan desain tersalin - tempel di WA / penawaran.'); }
    catch { setPesan('Gagal menyalin - izinkan akses clipboard di peramban.'); }
  };
  const keChecklistBarang = () => {
    setMenuPng(false);
    const n = kirimKeAlat('cekbarang', {
      sumber: `BOM Desain 3D${namaDesain ? ` · ${namaDesain}` : ''}`,
      barang: bomSekarang().filter(b => b.jumlah > 0).map(b => ({ nama: b.item, spek: b.ukuran, qty: b.jumlah, satuan: b.satuan, kategori: b.kategori, ket: b.catatan })),
    });
    if (!n) setPesan('BOM masih kosong - tambahkan perangkat ke ruang terlebih dahulu.');
  };
  const kelompok: { judul: string; ket?: string; item: Item[] }[] = [
    { judul: 'Gambar PNG', ket: 'Isi foto (label, ukuran, sinar) ikut pilihan di "Cetak lembar A4…". Resolusi 2× layar.', item: [
      [Camera, 'Tampilan sekarang', 'Sudut kamera saat ini', () => unduhFoto('sekarang', 'tampilan')],
      [Denah, 'Denah dari atas', 'Tata letak & ukuran', () => unduhFoto('atas', 'denah')],
      [RectangleHorizontal, 'Tampak depan', 'Menghadap dinding depan', () => unduhFoto('depan', 'tampak depan')],
      [PanelLeft, 'Tampak samping', 'Dari sisi kanan ruang', () => unduhFoto('kiri', 'tampak samping')],
      [Grid2x2, '4 tampak dalam 1 gambar', 'Perspektif, denah, depan, samping', unduhEmpatTampak],
      [FileImage, 'Lembar cetak sebagai gambar', 'Isi sama dengan Cetak', () => jalankanPng(pngLembar)],
    ] },
    { judul: 'Dokumen', item: [
      [Printer, 'Cetak lembar A4…', 'Pilih isi: Ringkas untuk klien atau Lengkap untuk tim teknis', bukaAturCetak],
      [DraftingCompass, 'Denah CAD (.dxf)', 'AutoCAD · ukuran mm, per lapis', unduhDxf],
      [FileSpreadsheet, 'BOM Excel (.xlsx)', 'Perangkat, aksesori, isi rack, kabel', unduhBomExcel],
      [ListChecks, 'Jadikan checklist proyek', 'Checklist instalasi di Project Progress', () => setChecklistBuka(true)],
      ...(alatAvBoleh('cekbarang') ? [[ClipboardCheck, 'Kirim BOM ke Checklist Barang', 'Cek barang datang: qty diterima, SN & foto', keChecklistBarang] as Item] : []),
      [ClipboardCopy, 'Salin ringkasan', 'Teks daftar perangkat untuk WA / penawaran', salin],
    ] },
    { judul: 'Model 3D', item: [
      [Box, 'Simpan ke laptop (.glb)', 'Buka lagi di sini, SketchUp atau Blender', a.simpan.unduhGLB],
    ] },
  ];
  return (
    <>
      <Menu label="Ekspor: gambar, denah CAD, BOM Excel, cetak, ringkasan, model .glb" ikon={Download} teks={sibukPng ? 'Membuat...' : 'Ekspor'} utama kanan lebar="w-72"
        buka={menuPng} onBuka={setMenuPng} disabled={sibukPng}>
        {kelompok.map((k, i) => (
          <div key={k.judul}>
            {i > 0 && <GarisMenu />}
            <JudulMenu><span title={k.ket}>{k.judul}</span></JudulMenu>
            {k.item.map(([Ikon, l, ket, aksi]) => <ItemMenu key={l} ikon={Ikon} label={l} judul={ket} onClick={() => void aksi()} />)}
          </div>
        ))}
      </Menu>
      {aturCetak && <ModalIsiCetak isiBagian={isiBagian} setIsiBagian={setIsiBagian} isiFoto={isiFoto} setIsiFoto={setIsiFoto} onTutup={() => setAturCetak(false)}
        onCetak={() => { setAturCetak(false); cetak(); }} onPng={() => { setAturCetak(false); void jalankanPng(pngLembar); }} />}
      {checklistBuka && <ModalChecklistBom judulAwal={namaDesain || 'Ruang AV'} buatDraft={draftChecklist} onTutup={() => setChecklistBuka(false)} />}
    </>
  );
}
