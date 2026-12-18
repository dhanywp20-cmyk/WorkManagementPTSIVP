# Tools Team — struktur kode

Menu **Tools Team** (`app/tools-team/page.tsx`) berisi tiga alat. Tiap alat punya satu berkas
**kerangka** kecil di folder ini dan satu **folder kelompok** berisi logikanya.

```
_components/
  Desain3D.tsx       kerangka Desain 3D Ruang AV        → desain3d/  (lihat desain3d/README.md)
  KalkulatorLED.tsx  kerangka LED Configurator        → led/
  KalkulatorAV.tsx   kerangka Kalkulator AV (12 sub)    → av/ (termasuk Mikrofon & Pipa / Tray: lib/av/mikrofon.ts, konduit.ts)
  SLD.tsx            kerangka Single Line Diagram       → sld/ (logika murni lib/sld/, diuji uji/sld.ts)
  ChecklistBarang.tsx kerangka Checklist Barang         → cekbarang/ (impor Excel / PDF, PDF hasil + tanda tangan;
                     logika murni lib/checklist/barang.ts, diuji uji/checklist-barang.ts)
  bersama/           dipakai semua alat: ui.tsx (isian, kartu, nilai), cetak.ts (lembar A4 & PNG),
                     riwayat.ts (undo / redo), MenuBilah.tsx (toolbar ringkas SLD & Desain 3D: tombol ikon,
                     menu tarik-turun, segmen, sakelar)
```

Rumus murni yang dipakai lintas modul (ukuran layar, lumen, bandwidth, SPL, hitung LED,
koneksi & daya LED) ada di `lib/av/hitung.ts` dan diuji di `uji/av-hitung.ts`.

## led/ — LED Configurator

```
led/
  useKeadaanLED.ts    isian, referensi produk, hasil hitung, hardware Novastar, data koneksi & daya, BOM
  useEksporLED.ts     ringkasan teks, lembar cetak / PNG (LED, BOM & penawaran, Screen & Power Connection)
                      svgKoneksi = lembar Screen Connection versi SVG murni (lib/lembar-svg.ts): disimpan sebagai svg_koneksi
                      (lampiran & zip Request Design) dan dipakai tombol PNG / SVG di kanvas, isinya sama dengan export AV Design.
                      Diuji uji/led-dokumen-koneksi.ts
  data.ts             pengaturan BOM, pitch & cabinet umum, daya / berat per m²
  layar.ts            multi screen: Screen 2, 3, … (modul & ukuran sendiri) dalam isian.layarLain; Screen 1 = isian utama.
                      Semua screen digerakkan SATU video processor: hardware dipilih dari total piksel & port (hTotal),
                      "Jumlah screen identik" disembunyikan saat multi. Tab screen + tombol tambah di judul KartuSpesifikasi (panel/KartuMultiLayar).
                      koneksi/multi.ts menyusun semua screen: nomor port bersambung (opsi pisahKartu = screen baru mulai
                      di kartu output baru seri H), ppk / cadangan / kapasitas port diambil dari Screen 1. Diuji uji/led-multi-screen.ts
  ruang.ts            ukuran dinding & tinggi layar dari lantai (isian.ruang) - hanya untuk gambar panggung
  panggung/           Calculator LED gaya configurator: PanggungLED (toolbar Reset / Penggaris / Satuan m-ft / Konten / Orang,
                      stepper kolom & baris di garis ukur), GambarPanggung (SVG dinding + layar + siluet 170 cm), geometri.ts (murni)
  panel/              PanelLangkah (panel kanan: Langkah 1 Project & ruangan, 2 Spesifikasi, 3 Koneksi & ekspor),
                      KartuProject, KartuSpesifikasi, KartuHasil, KartuHardware, KartuBom, CatatanLED,
                      BarSub, AksiFile, ModalBersama, KartuLayar, TampilanDaya, TampilanKoneksi
  koneksi/            Screen Connection: data.ts (murni), svg.ts, teks.ts, useRuangKoneksi.ts,
                      RuangKoneksi.tsx + PanelCara, PanelUkuranRC, PanelPort, KanvasKoneksi, TabelPort
                      urutanModul.ts (murni) + EditorUrutanModul: nomor M1, M2, ... dalam satu receiving card bisa diubah (pola, tukar, nomori ulang);
                      disimpan di koneksi.urutanModul per screen, ikut gambar detail, cetak & ringkasan. Diuji uji/led-urutan-modul.ts
  referensi/          Referensi tim: nama kembar ditunjuk di PanelKembar (nomor baris) dan dibereskan lib/av/referensi-kembar.ts:
                      spesifikasi sama digabung, yang beda diberi tanda (mis. ukuran) di nama. Diuji uji/led-referensi-tim.ts
  daya/               Power Connection: data.ts (murni), svg.ts, teks.ts, RuangDaya.tsx
  referensi/          referensi produk LED milik bersama: useReferensiLED (draf lokal + kirim ke tim), EditorReferensiLED, BarisModul, TabelHardware, BannerReferensi
                      Semua anggota boleh menambah; baris yang ada hanya diubah pembuatnya atau Admin. Server menggabungkan per baris
                      (lib/av/referensi-led.ts), jadi simpanan bersamaan tidak saling menimpa. Diuji uji/led-referensi-tim.ts
                      perancang/: gambar panel belakang VP / sending card disusun manual (palet colokan, geser, tulisan, nomor LAN), disimpan di
                      Hardware.panel (lib/av/panel-rancangan.ts, murni) dan dipakai bila jumlah port LAN-nya sama dengan controller;
                      selain itu kembali ke skema resmi / panel sederhana (lib/av/panel-controller.ts). Diuji uji/panel-rancangan.ts
  adapterLED.ts       simpan / buka hitungan LED lewat bilah Berkas bersama
```

## sld/ — Single Line Diagram

Template ekspor BAKU, meniru SLD contoh final yang disetujui pemilik (A3 landscape, 2 sheet):
sheet 1 = strip judul kiri + diagram foto perangkat & kabel berwarna; sheet 2 = Daftar Koneksi,
Gambar Perangkat, Daftar Perangkat, Catatan Pemasangan, blok judul. Warna, huruf & kolom dikunci
di `lib/sld/gaya.ts`, `lembar1.ts`, `lembar2.ts` dan dijaga `uji/sld.ts` - jangan dibuat bertema.

Sheet 1 bisa berkertas A3 (bawaan, template baku) atau 16:9 (420 x 236,25 mm): strip judul dan bingkai mengikuti tinggi
kertas, perangkat & teks diskalakan saat kertas diganti; sheet 2 selalu A3. Teks bebas (dok.teks) dan ukuran huruf label
(per perangkat / kabel atau semua label lewat dok.huruf, 0,5x - 3x) ikut ke PDF, PNG & Visio.

Satu proyek bisa berisi beberapa ruangan (seperti Request Design): ruangan 1 di dok utama (namaRuang), ruangan berikutnya di
dok.ruangLain. lib/sld/ruang.ts: dokRuang() memberi tampilan satu ruangan (blok judul bersama) sehingga semua fungsi lembar /
Visio tetap per ruangan; gabungRuang() menulis balik. useKeadaanSLD menyimpan proyek, `dok` = ruangan aktif.
Editor: nama proyek di samping Simpan, bilah Ruangan, katalog = laci geser dari kiri, Properti = popup kanan atas (Sheet 1 saja).

Sheet 3 = BOQ, meniru BOM Excel acuan pemilik (judul, Proyek / Lingkup / Disusun oleh, kepala navy, seksi "A. PERANGKAT UTAMA",
foto per baris, Harga kuning kosong, Total = Qty x Harga). Satu sumber (lib/sld/boq.ts) untuk tampilan, PDF (HTML) & Excel
(lib/sld/excel.ts, exceljs). Spesifikasi Singkat & Fungsi diisi tim di tabel (dok.boq), Harga sengaja kosong untuk sales.
Kanvas baru & contoh memakai 16:9; draf lama tanpa kertas diubah sekali ke 16:9.

Dua isi ekspor dari SLD yang sama: **Full Detail** (2 sheet, internal - "NO SHARE") dan **Simple** (hanya sheet 1,
"no dtl", aman dibagikan ke klien). Sheet 2 terisi otomatis: perangkat tanpa No. BOM dinomori setelah No. BOM
yang ada (kategori + model sama digabung walau nama di diagram beda; tanpa model = per jenis produk, beban non-pasokan seperti tirai/lampu/AC/FCU/MCB tidak masuk), kolom Fungsi kosong
diisi dari jenis kabel. Kabel bus (bercabang) jadi satu baris per perangkat tujuan (K5.1, K5.2, ...).

```
lib/sld/
  tipe.ts       DokSLD, Perangkat, Kabel, ukuran halaman
  gaya.ts       warna kabel, huruf, watermark (tetap)
  rute.ts       kabel memutari perangkat lain (sisi sambung pindah bila terhalang, rute siku menghindar)
  geometri.ts   nomor K / P, sisi sambung, rute garis siku, letak label, putar & balik perangkat (kotak sambung = kotak setelah diputar)
  primitif.ts   tata letak bersama (kotak, garis, teks, sel tabel) -> SVG & Visio dari sumber yang sama
  lembar1.ts    SVG sheet 1     lembar2.ts  SVG sheet 2     turunan.ts  isi tabel & pemeriksaan
  vsdx.ts       ekspor Visio: shape bergambar + titik sambung, kabel = connector yang menempel (glue);
                vsdx-bentuk.ts / vsdx-gaya.ts (style dasar). Visio WAJIB punya visio/windows.xml
  katalog.ts    templat per kelompok (Display TCL & Philips BDL, middleware WyreStorm, sumber input, ...) + saran model
  foto-produk.ts  FOTO PRODUK ASLI bawaan (public/sld/produk/*.jpg, dari situs resmi pabrikan) per item katalog AV
  ikon.ts / ikon-layar.ts  ilustrasi 2D - hanya untuk barang non-AV (tirai, gorden, lampu, AC/FCU, MCB) atau bila foto dihapus
  teks-bebas.ts teks bebas di sheet 1 (baris, warna, tebal, putar)
  ruang.ts      proyek multi ruangan (tampilan per ruangan, tambah / hapus / ganti nama)
  boq.ts        sheet 3 BOQ: baris, gaya & HTML      excel.ts  buku Excel sheet 1 (gambar), sheet 2 (tabel), sheet 3 (BOQ)
  panjang-kabel.ts  panjang kabel per tujuan (Ujung.panjang, meter): kolom Panjang di Daftar Koneksi, tabel REKAP KABEL (Sheet 2,
                hanya bila ada panjang) & seksi "KABEL" di BOQ (qty = total meter dibulatkan ke atas) - uji/sld-panjang-kabel.ts
  dinding.ts    videowall & LED dari foto asli: susunan "4 x 3" / ukuran "6 x 2 m" / "8 x 4 kabinet" dibaca dari nama & keterangan,
                konten otomatis per panel ber-bezel (videowall) atau satu gambar layar penuh tanpa garis (LED), perspektif seperti foto acuan
  dok.ts        buat / bersihkan dokumen, tanpaFoto / pasangFoto, hapusPerangkat (kabelnya ikut, cabang bus dirapikan), kabelYatim
                contoh.ts  contoh Voice Kamar Pasien
  pilih.ts      pilih banyak (kotak seret), geser grup, salin / tempel (kabel antar item ikut, id baru), ratakan, jepret garis panduan
  rapikan.ts    jumlah di nama ("x 4") jadi Qty, label tertimpa kabel / perangkat dipindah otomatis
  garis-bebas.ts  garis & panah keterangan (alat Panah, L): bebas di mana saja, ujung panah / warna / tebal / putus-putus,
                ikut PDF, PNG & Visio, tidak masuk BOQ / Sheet 2 - uji/sld-garis-bebas.ts
  zona.ts       area kotak putus-putus berlabel (Rack / Wall / Ceiling / ruangan), ukuran huruf & tebal garis bisa diatur - sheet 1 & Visio, tidak masuk BOQ
  bom.ts        baca BOM .xlsx (baris + foto kolom Gambar + crop Excel)  zip.ts  baca / tulis ZIP tanpa dependensi
  ekspor.ts     (browser) SVG per sheet + foto tersemat, .vsdx, PNG, berkas paket - dipakai juga Request Design
  sematkan.ts / ilustrasi.ts  (browser) foto bawaan jadi data URL, ilustrasi jadi PNG
_components/sld/
  useKeadaanSLD.ts  dokumen + undo/redo + draf localStorage
  KanvasSLD.tsx     seret perangkat, ubah ukuran, tarik "+" untuk kabel, geser jalur
  PanelKatalog, PanelSamping (Properti, Koneksi, Judul & catatan, Periksa), ekspor.ts (unduh PDF A3 / PNG / Visio)
  PanelPilihan.tsx  banyak item (salin / tempel / ratakan), posisi teks keterangan 8 arah, properti area
  PopupGeser.tsx    popup properti bisa diseret, dikecilkan & dikembalikan (posisi diingat di browser)
  PilihModel.tsx    grup BOQ: pilih model yang sudah ada di proyek atau buat model baru (satu / banyak item sekaligus)
  useSimpanSLD.ts   simpan / buka server + cek versi server lebih baru (muat otomatis bila tidak ada perubahan lokal)
  ImporBom.tsx      foto & perangkat dari BOM;  AmbilBrosur.tsx  potong foto produk dari brosur PDF
  foto-lokal.ts     foto, galeri & logo watermark di IndexedDB browser;  PengaturanWatermark.tsx  aktif / ganti logo
  KatalogTim.tsx / useKatalogTim.ts  katalog object buatan tim (lib/sld/katalog-tim.ts, migrasi 071, API tools-team/sld/katalog)
```

FOTO PERANGKAT HANYA DI BROWSER: tidak pernah diunggah ke Supabase / Vercel (hemat egress). Draf di
localStorage disimpan lewat `tanpaFoto()`, foto terpisah di IndexedDB. Fitur simpan ke server nanti
WAJIB memakai `tanpaFoto()` - dijaga uji/sld.ts.

Foto lokal TIDAK diingat per model lagi (dulu terpasang otomatis ke setiap SLD yang dibuka dan menyebar salah,
mis. screenshot). Ctrl+C mengisi clipboard sistem dengan penanda `[SLD-AV]`, Ctrl+V hanya menempel item bila
penanda itu ada; gambar dari clipboard selalu dikonfirmasi dulu sebelum jadi foto. Periksa: "Hapus semua foto lokal".

SATU-SATUNYA PENGECUALIAN: katalog tim. Object yang sengaja dibagikan lewat "Tambah object" / "Simpan ke
katalog tim" disimpan dengan foto JPEG kecil (maks 400 px, dikompres di browser, maks 160 ribu karakter) di
tabel tools_sld_katalog. Daftar katalog tidak memuat foto; foto disajikan per object lewat
/api/tools-team/sld/katalog/{id}/{versi} dengan cache browser permanen (sekali unduh per versi). SLD hanya
menyimpan URL itu (lolos fotoSah), jadi tampil sama di semua akun.

## av/ — Kalkulator AV

`KalkulatorLayar`, `KalkulatorDisplay`, `KalkulatorProyektor`, `KalkulatorSinyal`, `KalkulatorAudio`, `KalkulatorDaya`,
`KalkulatorRak`, `KalkulatorPoE`, `KalkulatorKamera` (FOV & DORI IEC 62676-4, rumus `lib/av/kamera.ts`, uji `uji/av-kamera.ts`),
`KalkulatorMikrofon` (cakupan mic plafon / meja + denah, NOM; `lib/av/mikrofon.ts`), `KalkulatorKonduit` (isi pipa EMT / tray menurut
NEC Bab 9; `lib/av/konduit.ts`; keduanya diuji `uji/av-konduit-mikrofon.ts`), `KalkulatorKonversi`
(satu berkas per kalkulator) + `lembar.ts` (lembar cetak bersama).

## Pola yang dipakai semua alat

1. **Kerangka** (`Desain3D.tsx`, `KalkulatorLED.tsx`) hanya memanggil hook lalu menyusun panel.
2. **Keadaan** di satu hook (`useKeadaanDesain`, `useKeadaanLED`) — satu sumber kebenaran.
3. **Aturan & hitungan murni** (tanpa React) di `inti/`, `data.ts`, atau `lib/av/hitung.ts` — diuji.
4. **Panel** menerima satu objek `a` (keadaan + hook) dan hanya membongkar yang dipakainya.
5. Batas ukuran berkas ±300 baris; lebih dari itu dipecah per kelompok.
