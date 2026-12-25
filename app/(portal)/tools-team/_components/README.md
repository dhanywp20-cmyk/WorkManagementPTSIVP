# Tools Team

Setiap alat memiliki satu berkas kerangka di folder ini dan satu folder berisi logikanya.
Kerangka hanya memanggil hook dan menyusun panel.

| Alat | Kerangka | Tampilan dan hook | Aturan hitungan |
|---|---|---|---|
| Desain 3D Ruang AV | `Desain3D.tsx` | `desain3d/` | `desain3d/inti/` |
| LED Configurator | `KalkulatorLED.tsx` | `led/` | `lib/av/led/`, `lib/av/hitung/` |
| Kalkulator AV | `KalkulatorAV.tsx` | `av/` | `lib/av/` |
| Single Line Diagram | `SLD.tsx` | `sld/` | `lib/sld/` |
| Checklist Barang | `ChecklistBarang.tsx` | `checklist-barang/` | `lib/checklist/barang.ts` |
| Perbandingan Produk | `ProductComparison.tsx` | `perbandingan/` | `lib/perbandingan/` |
| Pustaka Produk | `Pustaka.tsx` | `pustaka/` | `lib/pustaka/` |

`bersama/` berisi komponen yang dipakai semua alat: isian dan kartu (`Ui.tsx`), menu bilah,
cetak, riwayat undo/redo, serta simpan dan buka berkas (`berkas/`).

## Pola

1. Keadaan alat berada di satu hook, misalnya `useKeadaanSLD` atau `useKeadaanLED`.
2. Hitungan ditulis sebagai fungsi murni dan diuji di folder `uji/`.
3. Panel menerima keadaan dari hook dan tidak menghitung ulang.

Struktur Desain 3D dijelaskan di [desain3d/README.md](desain3d/README.md).

## LED Configurator

| Folder | Isi |
|---|---|
| `led/panel/` | Langkah pengisian, hasil, perangkat pengendali, dan BOM |
| `led/panggung/` | Gambar dinding, layar, dan orang sebagai pembanding ukuran |
| `led/koneksi/` | Screen Connection: urutan receiving card, port, dan modul |
| `led/daya/` | Power Connection |
| `led/referensi/` | Referensi produk milik tim, termasuk gambar panel pengendali |

- Beberapa layar digerakkan oleh satu video processor. Perangkat dipilih dari jumlah piksel
  dan port seluruh layar, dan nomor port berlanjut antar layar.
- Semua anggota dapat menambah referensi produk. Baris yang sudah ada hanya dapat diubah
  pembuatnya atau admin; server menggabungkan perubahan per baris.

## Single Line Diagram

| Folder | Isi |
|---|---|
| `sld/keadaan/` | Aksi pada dokumen: perangkat, kabel, keterangan, salin tempel, ruangan |
| `sld/kanvas/` | Gambar diagram dan interaksi tetikus atau sentuhan |
| `sld/panel/`, `sld/properti/`, `sld/modal/` | Katalog, properti, dan jendela tambahan |
| `lib/sld/gambar/` | Letak, rute kabel, dan lembar SVG |
| `lib/sld/ekspor/` | Visio, Excel, dan BOQ |
| `lib/sld/katalog/` | Katalog perangkat, ikon, dan foto produk |

- Lembar 1 berisi diagram, lembar 2 daftar koneksi dan perangkat, lembar 3 BOQ. Warna, huruf,
  dan kolomnya mengikuti templat perusahaan yang dikunci di `lib/sld/gambar/` dan diuji
  `uji/sld.ts`.
- Ekspor *Full Detail* memuat semua lembar untuk kebutuhan internal. Ekspor *Simple* hanya
  memuat diagram dan dapat diberikan kepada pelanggan.
- Foto perangkat disimpan di peramban (IndexedDB) dan tidak diunggah. Dokumen yang dikirim ke
  server selalu melalui `tanpaFoto()`.
- Pengecualiannya katalog tim: objek yang dibagikan disimpan bersama foto kecil di tabel
  `tools_sld_katalog` dan disajikan melalui `/api/tools-team/sld/katalog`.
