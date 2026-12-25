# Desain 3D Ruang AV — arsitektur kode

Lihat juga `../README.md` (struktur seluruh Tools Team).

`../Desain3D.tsx` hanya **kerangka** (±140 baris): memanggil hook per kelompok engine lalu
menyusun panel. Logika ada di folder-folder di bawah, dipisah menurut tanggung jawab —
dari yang paling murni (tanpa three.js / React) ke yang paling dekat ke layar.

```
desain3d/
  inti/      data & aturan murni — TANPA three.js / React / DOM (diuji di uji/*.ts)
  bangun/    geometri three.js prosedural (model tiap benda, ruangan, tekstur)
  mesin/     engine kanvas: renderer, kamera, adegan, alat bantu, label
  impor/     objek dari luar: berkas 3D (glTF/OBJ/FBX/DAE/STL/...), siluet dari gambar
  aksi/      aksi edit desain (template, tambah, salin, tempel, ruang & bukaan)
  simpan/    simpan & buka: server tim, laptop (.glb), produk tim, Objek saya (pribadi, ekspor/impor .json),
             template default kategori (Admin) + ingatan kanvas awal, tekstur lantai/dinding
  ekspor/    foto kanvas, PNG, lembar cetak A4
  panel/     komponen React: BilahAlat (toolbar 2 baris: berkas & tampilan / alat & aksi benda terpilih), panel samping, kartu hasil, modal
  useKeadaanDesain.ts   seluruh state + nilai turunan (satu sumber kebenaran)
```

Arah ketergantungan **satu arah**: `panel → (aksi, simpan, ekspor, mesin) → bangun → inti`.
`inti/` tidak pernah mengimpor dari folder lain (kecuali tipe `impor/kontur`, `impor/berkas3d`).

## inti/ — data & aturan (murni)

| Berkas | Isi |
|---|---|
| `tipe.ts` | `Benda`, `Ruang`, `Jenis`, label, konstanta pemasangan, `warnaSah` |
| `ruang.ts` | ruang bersambung, sekat, pintu & jendela, salin / petakan / pusatkan isi |
| `produk.ts` | spesifikasi & ukuran produk dari datasheet (videowall, IFP, layar, TV, rack, tribun, bidang) |
| `katalog.ts` | katalog "Tambah", `bendaBaru`, set ruang kelas, `tandaBentuk`, `tinggiAlasDi` |
| `cahaya.ts` | lampu, lux langsung + pantul, cahaya siang, kontras proyektor |
| `audio.ts` | speaker, line array, cakupan speaker plafon |
| `proyektor.ts` | lensa (throw ratio, zoom, koreksi jarak L = TR × W − b, batas lens shift, rasio 16:9/16:10/17:9/4:3/21:9), arah, sinar ke layar, luminance (lux × gain / π) - setara kalkulator Panasonic TDC (uji/proyektor-panasonic.ts) |
| `instalasi.ts` | instalasi proyektor Ceiling (terbalik) / Desktop (tegak): bawaan dari pemasangan, arah lens shift |
| `muatDesain.ts` | rapikan desain yang dibuka (LED, proyektor lama tanpa instalasi: lensa tetap di titik yang sama) |
| `efekRasio.ts` | efek rasio sinyal terhadap panel proyektor: ikut / penuh / pillarbox / letterbox, bagian panel terpakai, saran resolusi panel |
| `plafon.ts` | model plafon (polos, kotak-kotak rangka T, open cell): garis modul seimbang, letak proyektor di modul, bukaan proyektor tanam, bidang tanpa bukaan |
| `blending.ts` | area blending antar proyektor: lebar (cm) menyusuri permukaan & persen gambar (piksel dari resolusi panel) |
| `susunBlending.ts` | susun proyektor identik jadi edge blending ke layar seperti kalkulator Panasonic: lurus tanpa keystone, TR dalam rentang zoom, lens shift dalam daerah lensa |
| `lensaPanasonic.ts` | lensa nyata PT-MZ882 (ELU20 / ELW22 / ELW20 / ELS20) untuk template Mapping, Immersive & Simulator - angka sama dengan Pustaka (uji/desain3d-template-lensa.ts) |
| `kabel.ts` | jalur & panjang kabel ke rack, **legend warna standar** |
| `rak.ts` | isi rack (elevation) |
| `bom.ts` | BOM: perangkat & furnitur (dijumlah), aksesori pemasangan, isi rack, kabel; draf checklist instalasi Project Progress |
| `template.ts` | template kategori ruangan (terkunci — selalu dibuat ulang dari kode) |
| `pustaka.ts` | isi proyektor / display / speaker dari Pustaka Tools Team (katalog produk Admin) |
| `teks.ts` | teks / keterangan manual: baris, tinggi huruf, ukuran kotak dari isi |
| `teksturRuang.ts` | tekstur gambar sendiri lantai & dinding: kunci, ubin (m), gambar yang ikut disimpan |
| `presisi.ts` | snap grid geser / putar (+ magnet), penggaris: panjang, rincian datar / tinggi, format mm |
| `tata.ts` | tapak ikut rotasi, ratakan & sebar, magnet ke tepi benda lain, larik, geser tepat, kelompok sembunyikan |
| `rasioLayar.ts` | ganti rasio layar proyektor seperti kalkulator Panasonic / Epson / Vivitek: rasio lebih lebar = lebar tetap, lebih sempit dari panel proyektor = tinggi tetap (21:9 = 64:27) |
| `titikUkur.ts` | magnet penggaris: pojok / tengah sisi / pusat gambar proyektor, lensa, pojok layar - ukuran penggaris = kalkulator lensa |
| `tampak2d.ts` | mode 2D (tampak atas / depan / belakang / samping): kontur benda, sinar, garis ukur mm (ruang, proyektor ke dinding / lantai / plafon, jarak lempar L, ukuran gambar) |
| `badanProyektor.ts` | badan fisik proyektor: dimensi, letak sumbu lensa (dilihat dari depan, − kiri / + kanan), intake & exhaust. Data per model dari pustaka brosur `lib/data/badan-proyektor.json` (gambar dimensi & manual resmi, dicari `badanResmi` di `lib/av/proyektor/badan-proyektor.ts`) - tidak ada satu nilai untuk semua merek; model di luar daftar diisi manual di panel atau Pustaka › Proyektor › Badan fisik (uji/desain3d-badan-resmi.ts) |
| `pandangan.ts` | pandangan tersimpan (seperti Scenes SketchUp): sudut kamera bernama di `ruang.pandangan`, maks 12, dibersihkan saat dibuka (uji/desain3d-pandangan.ts); UI `panel/PandanganTersimpan.tsx` di menu Kamera |
| `index.ts` | barrel: `import { ... } from '../inti'` |

## bangun/ — geometri three.js

`index.ts` berisi `buatModel` sebagai **tabel pembangun per jenis** (`PEMBANGUN: Record<Jenis, …>`),
bukan `switch` raksasa. Menambah jenis benda baru = satu fungsi `bangunXxx` di kelompoknya +
satu baris di tabel (TypeScript menolak bila ada jenis yang terlewat).

| Berkas | Isi |
|---|---|
| `dasar.ts` | primitif bersama (kotak, papan, pipa, batang, ekstrusi) & `Konteks` pembangun |
| `display.ts` | videowall, TV / signage, IFP, LED, layar, proyektor + bracket / hollow / standfloor |
| `audio.ts` | speaker (dinding, kolom, line array, plafon), mic, touch panel, rack |
| `konferensi.ts` | kamera, paperless lift |
| `furnitur.ts` | meja (7 bentuk), kursi |
| `lampu.ts` | lampu plafon |
| `venue.ts` | tribun, panggung |
| `mapping.ts` | bidang mapping, objek mapping (bentuk dasar & siluet), model 3D impor |
| `teks.ts` | teks manual: tulisan di kanvas 2D -> bidang (dinding / lantai) atau billboard menghadap kamera |
| `ruangan.ts` | lantai & dinding tiap ruang, sekat, pintu & jendela |
| `plafon.ts` | plafon tiap ruang (grup terpisah dari raycast): bidang berlubang, rangka T / sirip open cell, ruang gelap di atas bukaan, tampak hanya dari dalam ruang |
| `permukaan.ts` | tekstur bahan: kayu, kain, gril speaker, logam berlubang, dinding aksen |
| `tekstur.ts` / `konten.ts` / `rak.ts` | tekstur kanvas: lantai & lampu · konten layar (pola, CCTV, dashboard, home screen) · muka perangkat rack |

## mesin/ — engine kanvas

| Berkas | Isi |
|---|---|
| `useMesin.ts` | renderer, adegan, lampu, OrbitControls, gizmo, klik-pilih, putaran render |
| `useKamera.ts` + `kamera.ts` | arah pandang, pas ruangan, zoom, putar, fokus benda / kursi |
| `useAdegan.ts` | efek: ruangan, benda (bangun ulang hanya yang berubah), gizmo, cahaya |
| `alatBantu.ts` | label ukuran & produk, kerucut pandang, jangkauan speaker, kabel |
| `sinar.ts` | sinar proyektor: grid raycast ke bidang (diangkat tegak lurus permukaan, sisi depan menghadap lensa - tidak tembus ke balik layar / dinding yang disembunyikan), sel tepi & pojok dipecah halus sampai tepat di batasnya, nama di proyektor |
| `cahayaBenda.ts` | cahaya proyektor di benda per titik permukaan (masuk bingkai, menghadap lensa, tidak terhalang) |
| `teksCahaya.ts` | tulisan hitam kecil tercetak di cahaya: nama, jarak lensa → bidang, ukuran gambar, lux pusat & pojok |
| `bayangan.ts` | bayangan lembut & pendar cahaya layar |
| `blending.ts` | zona ungu area blending: segitiga yang tersinari dipotong bingkai lawan & sudut datang kedua lensa, raycast keterhalangan |
| `ukurBlending.ts` | garis ukur berpanah + kaki ukur, angka cm, garis penunjuk & kartu keterangan blending |
| `garisUkurDisplay.ts` | garis ukuran display merah (lebar & tinggi, mm) |
| `gambarKabel.ts` | jalur kabel sebagai tabung berwarna (InstancedMesh per warna) |
| `label.ts` | label CSS2D: anti-tumpuk, gambar ke foto, "Sembunyikan teks" (tombol Teks di kanvas) |
| `tipe.ts` | tipe `Mesin`, arah kamera standar |

## Alur data

```
useKeadaanDesain()  ── K ──►  useMesin(K) · useKamera(K) · useAdegan(K)
                              useAksiDesain(K) · useProdukTim(K) · useEkspor(K, kamera) · useSimpanDesain(K) · useTemplateKategori(K, aksi, simpan) · useObjekSaya(K)
                                          │
                     a = { K, kamera, aksi, produk, ekspor, simpan, template, objekSaya }  (panel/alat.ts)
                                          ▼
                     <BilahAlat a /> <KontrolKanvas a /> <PanelTambah a /> <KartuKabel a /> ...
```

## Aturan menjaga kerapian

- **Batas ukuran**: satu berkas sebaiknya ≤ ±300 baris. Lebih dari itu → pecah per kelompok.
- **Aturan / hitungan** (ukuran, jarak, lux, kabel) ditulis di `inti/` sebagai fungsi murni dan diuji
  di `uji/desain3d.ts` / `uji/objek-mapping.ts` — bukan di komponen.
- **Geometri** hanya di `bangun/`; **efek three.js** hanya di `mesin/`; **JSX** hanya di `panel/`.
- State baru ditambahkan di `useKeadaanDesain.ts`, lalu dibongkar di hook / panel yang memakainya.
