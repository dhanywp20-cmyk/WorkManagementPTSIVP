# Desain 3D Ruang AV

Kode dipisah menurut jaraknya dari layar, mulai dari aturan murni sampai komponen tampilan.

| Folder | Isi |
|---|---|
| `inti/` | Tipe data dan aturan ruang, perangkat, dan proyektor. Tanpa three.js, React, atau DOM |
| `bangun/` | Model tiga dimensi setiap benda dan ruangan |
| `impor/` | Berkas 3D dari luar dan siluet dari gambar |
| `mesin/` | Renderer, kamera, adegan, cahaya proyektor, dan garis ukur |
| `aksi/` | Menambah, menyalin, dan mengubah isi desain |
| `simpan/` | Simpan ke server tim, berkas `.glb`, dan objek pribadi |
| `ekspor/` | Foto kanvas, PNG, dan lembar cetak |
| `panel/` | Komponen React |

Keadaan desain berada di `useKeadaanDesain.ts`. Hook lain menerima keadaan itu sebagai
parameter:

```
useKeadaanDesain ─► useMesin, useKamera, useAdegan
                 ─► useAksiDesain, useProdukTim, useSimpanDesain, useEkspor
                 ─► komponen di panel/
```

## Susunan `inti/`

| Folder | Isi |
|---|---|
| `ruang/` | Ukuran ruang, sekat, pintu dan jendela, plafon, denah, tampak dua dimensi |
| `perangkat/` | Katalog, spesifikasi produk, audio, kabel, rack, dan BOM |
| `proyektor/` | Lensa, jarak lempar, cahaya, blending, dan bayangan |

Perhitungan proyektor mengikuti data pabrikan di `lib/data/` dan dibandingkan dengan
kalkulator resminya dalam tes `uji/proyektor-*`.

## Menambah jenis benda

1. Tambahkan jenisnya di `inti/tipe.ts` dan katalognya di `inti/perangkat/katalog.ts`.
2. Tulis fungsi pembangunnya di `bangun/` dan daftarkan di `bangun/index.ts`. TypeScript
   menolak build bila ada jenis yang belum terdaftar.
3. Tambahkan panel pengaturannya di `panel/benda/` bila diperlukan.
4. Tambahkan tes di `uji/desain3d*.ts`.
