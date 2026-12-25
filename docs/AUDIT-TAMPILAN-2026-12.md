# Audit Tampilan & Fitur Bawaan Semua Menu — Desember 2026

Tanggal: 10 Desember 2026 · Basis: `main` 66d5d7a (setelah PR #294)

Cara audit:

1. **Pemindai kode per menu**: pemakaian komponen bersama (`PageHeader`, `EmptyState`, `ConfirmDialog`,
   `Paginasi`, `TombolEkspor`), dialog bawaan peramban (`alert/confirm/prompt`), warna mentah, varian sudut,
   `<img>` tanpa `alt`, `select('*')`, `setInterval`.
2. **Potret production** (login admin, Chrome) tiap menu di desktop 1568 px, HP 375–390 px, dan lebar
   ±1000 px (laptop kecil / tablet).
3. **Pemindai mode gelap otomatis**: tiap halaman dibuka dalam mode Dark, animasi dimatikan, lalu dicari
   elemen berlatar putih/terang yang lolos dari tema. Popup header (Cari, Ticket, Require, Reminder,
   Review, Notifikasi) ikut dipindai.

Acuan gaya: skill `design-md` (Linear untuk daftar kerja, Stripe untuk angka & formulir) diterjemahkan ke
token platform (`lib/tampilan/token.ts`, `tailwind.config.ts`, kelas `.tombol-utama` / `.tombol-kedua`,
`.tabel-kartu`).

Prioritas: 🔴 tinggi (rusak / tak terbaca) · 🟠 sedang (tidak seragam, terlihat) · 🟢 rendah (rapi-rapi).
Status: ✅ dikerjakan di PR ini · ⏸ butuh keputusan pemilik · 📝 dicatat untuk nanti.

---

## Ringkasan lintas menu

| # | Temuan | Prioritas | Status |
|---|---|---|---|
| L1 | Mode gelap: baris tabel, kartu, dan kepala tabel tetap putih di 6 menu | 🔴 | ✅ |
| L2 | Tabel Summary Project hancur di lebar 900–1200 px (nama proyek jadi huruf menurun) | 🔴 | ✅ |
| L3 | Warna tombol aksi di header tidak seragam (hijau, biru, ungu, merah bercampur) | 🟠 | ✅ |
| L4 | Kartu statistik ganjil di HP menyisakan setengah baris kosong | 🟠 | ✅ |
| L5 | Header halaman: subjudul hilang di Request Schedule & Ticketing | 🟠 | ✅ |
| L6 | Tombol "+ + Tambah Report" (plus dobel) di Daily Report | 🟠 | ✅ |
| L7 | Request Design Project belum punya ekspor daftar (menu sejenis sudah) | 🟠 | ✅ |
| L8 | Judul kartu "TEAM HANDLERS" huruf kapital sendiri, kartu donat lain tidak | 🟢 | ✅ |
| L9 | `EmptyState` / `ErrorState` mencampur abu `gray` dan `slate`; warna bawaan `Paginasi` bukan warna merek | 🟢 | ✅ |
| L10 | Daftar akun Admin Panel (115 akun) tanpa paginasi | 🟢 | ✅ |
| L11 | Polling berkala di beberapa menu & `select('*')` (egress) | 🟠 | 📝 |

Yang **sudah sehat** dan tidak perlu disentuh: tidak ada lagi `alert()/confirm()/prompt()` bawaan peramban
di menu mana pun; semua `<img>` punya `alt`; konfirmasi hapus memakai `ConfirmDialog`; popup header
(Cari, Ticket, Require, Reminder, Review, Notifikasi) rapi di mode terang & gelap; mode Matte rapi di
semua menu; tata letak 4 menu daftar (Request Schedule, Request Design, Form Review, Ticketing) sudah
seragam (kartu statistik → 4 donat → daftar dengan filter).

---

## Per menu

### Header & kerangka (Cari, lonceng, Ticket, Require, Reminder, Review, Notifikasi)
- Sehat. Popup tiap pil, panel Notifikasi, dan Cari global terbaca di Matte & Dark, desktop & HP.
- Berkas: `app/(portal)/_kerangka/*`, `dashboard/_components/modal-notifikasi*.tsx`, `GlobalSearch.tsx`.

### Dashboard
- Sehat di Matte & Dark. Di HP angka ringkasan naik bertahap (animasi), bukan galat.
- Berkas: `dashboard/_components/beranda/*`, `widgets/*`.

### Learning Center
- 🟢 Header modul dibuat sendiri (bukan `PageHeader`) karena memuat tab; di HP subjudulnya hilang, garis
  atas & ikon indigo tetap (bukan warna merek), tab aktif Admin biru sedangkan Team indigo, gradasi ujung
  tab tetap putih di mode gelap. ✅ Disamakan dengan `PageHeader` (tab tetap menempel ke header).
- 🟢 Judul sub-halaman beda ukuran: "Bank Soal" `text-lg`, "Materi" `text-base sm:text-lg`, lainnya
  `text-base sm:text-xl`. ✅ Disamakan ke `text-base sm:text-xl`.
- Berkas: `learning-center/page.tsx:153`, `_components/KepalaTambahSoal.tsx:24`, `MateriPage.tsx:33`.

### Tech Note R&D
- Sehat di semua mode. 🟢 Belum ada ekspor daftar (📝, belum diminta).
- Berkas: `tech-note/_components/bagian-tech-note.tsx`.

### KPI Team
- 🔴 Mode gelap: baris genap tabel *Handler Performance* & *Riwayat KPI* putih (`#fff/#fafafa` inline),
  teks nyaris tak terbaca. ✅
  Berkas: `kpi-team/_components/TabelKinerjaHandler.tsx:124`, `BagianRiwayatKPI.tsx:71,137`.
- 🟠 Tombol header empat warna: Sync putih, *Mulai KPI* hijau `#047857`, *Pengaturan KPI* ungu, *Export*
  biru. Diseragamkan: aksi utama `.tombol-utama`, sisanya `.tombol-kedua`. ✅
  Berkas: `kpi-team/page.tsx:52-82`.

### Summary Project
- 🔴 Di lebar 900–1200 px kolom persen (Nama Project, Lokasi, Sales) terjepit kolom lebar-tetap sehingga
  nama proyek tampil satu huruf per baris. Tabel diberi lebar minimum + gulir mendatar seperti tabel lain. ✅
  Berkas: `summary-project/page.tsx:296`.
- 🟠 HP: 5 kartu statistik → kartu terakhir sendirian setengah lebar. ✅ (lewat `StatCardGrid`, L4)

### AV Solution Tools (Desain 3D, LED, Kalkulator AV, SLD, Comparison, Checklist, Pustaka)
- Sehat di Matte & Dark (kanvas 3D sengaja terang).
- 🟠 Di HP 7 tombol alat terlipat 4 baris (header 192 px). ✅ Jadi satu baris geser, alat aktif di tengah
  (header ±100 px). Isi alat (termasuk Desain 3D) tidak disentuh.
- Fitur dasar sudah lengkap di ketujuh alat - lihat "Tahap 4" di bawah.

### Request Schedule
- 🔴 Mode gelap: semua baris daftar putih (`--bg-baris: #ffffff` & `#fef2f2` hardcode). ✅
  Berkas: `reminder-schedule/_components/TabelJadwal.tsx:103`.
- 🟠 `PageHeader` tanpa subjudul (menu lain punya). ✅ Berkas: `_components/KepalaJadwal.tsx:21`.

### Request Design Project
- 🟠 Belum ada ekspor daftar; Request Schedule, Ticketing, Form Review, Daily Report sudah punya. Ditambah
  `TombolEkspor` (Excel / Cetak / PNG, mengikuti filter). ✅
  Berkas: `form-require-project/_components/DaftarRequest.tsx`.
- Catatan: saat halaman dibuka muncul popup "Request Memerlukan Perhatian" — disengaja, tidak diubah.

### Form Review Demo & BAST
- Sehat di semua mode.

### Ticket Troubleshooting
- 🔴 Mode gelap: semua baris tiket putih (`--bg-baris` hardcode) dan kartu *Team Handlers* tetap putih
  (gradien inline, tanpa `data-kartu3d`). ✅
  Berkas: `ticketing/_components/TicketListBody.tsx:174`, `DonutCards.tsx` (`HandlerDonutCard`).
- 🟢 Judul kartu *TEAM HANDLERS* kapital + `tracking-widest`; kartu donat lain huruf biasa. ✅
- 🟠 `PageHeader` tanpa subjudul. ✅ Berkas: `_components/KepalaTicketing.tsx:33`.

### Incentive PTS
- 🔴 Mode gelap: kartu *Insentif Saya* bergradien `via-white` — terang, teks tak terbaca. ✅
  Berkas: `incentive-pts/_components/IsiInsentif.tsx:30`.
- 🟠 Tombol *Export Summary* & pilihan *Semua Tahun* hijau sendiri. ✅

### Project Progress
- 🟠 Tombol *Proyek baru* biru (warna tema lama) — menu lain memakai warna merek. ✅
  Berkas: `project-progress/page.tsx:161`.
- 🟠 HP: 5 kartu statistik → kartu terakhir sendirian. ✅ (L4)

### Piket Showroom
- 🔴 Mode gelap: baris genap berlatar biru muda transparan → pita abu terang. ✅
  Berkas: `picket-showroom/page.tsx:182`.

### Daily Report
- 🔴 Mode gelap: kepala tabel *Activity List* putih (`TH` inline `rgba(248,250,252)`); lencana status abu
  inline teks gelap. ✅ Berkas: `daily-report/_components/bantu-halaman.tsx:26`.
- 🟠 Tombol "+ + Tambah Report" (ikon plus dan teks plus). ✅ Berkas: `daily-report/page.tsx:204`.

### Unit Movement Log
- 🟠 HP: 3 kartu statistik bertumpuk satu kolom, menu lain dua kolom. ✅ (L4)

### Admin Panel
- 🟢 Daftar akun (115) tanpa paginasi — gulir panjang. Ditambah `Paginasi` bersama. ✅
  Berkas: `dashboard/_components/pengguna/*`.

---

## Jaring pengaman mode gelap (lintas menu)

Selain perbaikan per berkas, `app/gaya/tema/gelap.css` diberi pemetaan untuk gaya inline terang yang paling
sering dipakai tapi belum tertangani (`#fafafa`, `rgba(248,250,252,…)`, gradien kartu `#fff → #f8fafc`,
abu `gray-50/100`, teks `gray-600..900`). Dengan ini komponen lama yang belum dipindah ke token tetap gelap.

## Tahap 4 — fitur lintas menu & AV Solution Tools

Prinsip: hanya fitur yang menutup celah nyata, mudah dibaca, dan **tidak menambah data baru** (membaca data
yang sudah ada dengan kolom terbatas). Semua angka di bawah dicek langsung ke database production (baca saja).

### Sudah lengkap (tidak ditambah agar tidak jadi fitur tanpa makna)
- AV Tools: simpan / buka (bilah Berkas) di LED, Kalkulator AV (9 sub), Comparison, Checklist; Desain 3D & SLD
  punya penyimpanan sendiri. Ekspor Salin / Cetak / PNG / **Simpan ke proyek** di 16 kartu hasil Kalkulator AV.
  Daftar perangkat diteruskan antar alat (Desain 3D, LED, Videowall, SLD → SLD / Checklist Barang). Request
  Design sudah menautkan Desain 3D, Screen Connection LED & SLD.
- Notifikasi assign: Ticketing, Request Schedule, Request Design, Comparison (in-app + WA), Form Review,
  Tech Note, Incentive (in-app). Ekspor ada di keempat menu daftar.

### Dikerjakan
| Celah | Perbaikan | Data |
|---|---|---|
| Agenda Dashboard (Aksi / Hari ini / Nanti) tidak memuat Request Design | Handler: request yang di-assign (terlambat, tenggat ≤5 hari, baru belum dimulai). Admin: jumlah menunggu assign; supervisor: yang dialihkan ke dirinya. Sales internal: request menunggu reviewnya | 2–3 query kecil, `count` tanpa baris |
| Jadwal piket pribadi tidak muncul di Agenda | "Anda piket hari ini / besok / N hari lagi" (5 hari) | 1 query, ≤6 baris |
| Briefing pagi tidak menyebut piket | Satu baris "Piket Showroom" untuk PIC hari itu (sendirian hanya push/Telegram, tidak memicu WA baru) | 1 query |
| Header AV Tools memakan layar HP | Lihat bagian AV Solution Tools | - |

Catatan data: `due_date` request bertipe timestamptz → dikonversi ke tanggal lokal (bukan dipotong UTC); 2 dari 3
request aktif hanya punya `assign_name` (data lama) → dicocokkan juga lewat nama; handler per ruangan belum pernah
dipakai (0 data) → tidak dibuatkan query.

### Keputusan pemilik (sudah dikerjakan)
1. **Notifikasi Unit Movement**: admin dapat notifikasi in-app + push saat unit masuk / keluar dicatat. ✅
2. **Notifikasi lama**: cron harian menghapus notifikasi yang **sudah dibaca** dan > 90 hari (544 baris saat dicek). ✅
3. **Ekspor Ticketing & Request Schedule** memakai `TombolEkspor` (Excel / Cetak / PNG) seperti menu lain; Excel
   lama (lembar dashboard & log aktivitas Ticketing) tetap dipakai untuk tombol Excel. ✅

### AV Solution Tools vs aplikasi kembarannya
Arahan pemilik: tiap alat dibandingkan dengan aplikasi sejenis di luar sana, lalu ditambah alat yang benar-benar
berguna (bukan sekadar simpan / buka). Semua dihitung di browser - tanpa tabel atau query baru.

| Alat | Kembaran | Celah yang ditutup | Uji |
|---|---|---|---|
| SLD | Microsoft Visio | Alat **Panah** (L): garis & panah keterangan bebas - ujung panah / titik / dua arah, warna, tebal, putus-putus, Shift = 0° / 45° / 90°; ikut PDF / PNG / Excel / .vsdx, tidak masuk BOQ | `uji/sld-garis-bebas.ts` (18) |
| Pustaka | Database ProjectorCentral | Urut per kolom (naik / turun / asli) & saring rentang spesifikasi; proyektor: **Cocok throw ratio** | `uji/pustaka-saring.ts` (9) |
| Checklist Barang | Aplikasi penerimaan barang gudang | **Pindai SN dengan kamera** (BarcodeDetector, mis. Chrome Android) & lencana **SN ganda** antar barang | `uji/checklist-sn-ganda.ts` (7) |
| Desain 3D | SketchUp (Scenes) | **Pandangan tersimpan**: sudut kamera bernama, terbang, perbarui, hapus; ikut simpan server / .glb / undo | `uji/desain3d-pandangan.ts` (8) |
| Kalkulator AV | Kalkulator lensa Axis / Hikvision / IPVM | Sub baru **Kamera**: FOV, px/m, tingkat DORI IEC 62676-4 (25 / 62,5 / 125 / 250 px/m), jarak maks wide & tele, jarak agar meja masuk | `uji/av-kamera.ts` (12) |
| LED Configurator | Kalkulator rental LED (ROE / Absen) | Kartu **Logistik & rigging**: spare, jumlah flight case, berat kirim, hanging bar / ground base, titik gantung, beban per titik, saran chain hoist 250-2.000 kg, beban per kolom | `uji/alat-kembaran.ts` |
| Comparison | Situs perbandingan spesifikasi | Hitungan **Unggul per merek** di bilah pratinjau & **Rapikan baris sama** (buang spesifikasi yang nilainya identik di semua produk, dengan konfirmasi) | `uji/alat-kembaran.ts` |
| Kalkulator AV | Extron / Kramer toolbelt | Sub baru **Konversi Satuan** (13 grup): panjang, luas, berat, suhu, lux ⇄ fc, nits ⇄ fL, W ⇄ BTU/h ⇄ PK, Mbps ⇄ MB/s ⇄ GB/jam, dBu ⇄ dBV ⇄ Vrms ⇄ Watt@Ω, rasio ⇄ dB, dB SPL ⇄ Pa, frekuensi ⇄ panjang gelombang, AWG ⇄ mm²; tidak disimpan ke server | `uji/alat-kembaran.ts` |
| Pustaka | versus.com / ProjectorCentral | Banding: tanda **✓ Terbaik** per spesifikasi terukur (↑/↓) & lencana **Unggul di N**; baris proyektor: tombol **Hitung** (jarak lempar wide-tele, ukuran gambar dari jarak, nits/fL, lens shift dalam meter) | `uji/alat-kembaran.ts` |
| Checklist Barang | Snipe-IT / aplikasi label aset | **Label QR**: A4 24 / 40 label atau printer termal 50 × 30 mm, semua / hanya ber-SN, satu label per unit sesuai Qty; QR berisi nama, spek, SN, no. dokumen, project | `uji/alat-kembaran.ts` |

### Menu kerja: tampilan baru (Desember 2026, lanjutan)
| Menu | Kembaran | Ditambah | Uji |
|---|---|---|---|
| Ticket Troubleshooting | Jira / Linear board | Tombol **Daftar \| Papan**: Kanban per status, umur tiket, Overdue & prioritas di kartu, klik = detail | `uji/papan-kalender.ts` |
| Request Design Project | Trello | Tombol **Daftar \| Papan**: kolom status, tenggat (telat / hari ini / besok), jumlah pesan baru, kebutuhan | `uji/papan-kalender.ts` |
| Request Schedule | Google Calendar / Cal.com | Tombol **Daftar \| Kalender**: grid bulan, tanda **bentrok** (orang sama, hari sama, jam < 90 menit), unduh **.ics sebulan** | `uji/papan-kalender.ts` |

Semua tampilan dihitung dari data yang sudah dimuat (tanpa query tambahan); pilihan tampilan disimpan di browser.

### Desain 3D: data fisik proyektor dari brosur (koreksi pemilik)
Temuan: semua proyektor memakai satu nilai lensa (+0,22 × lebar), jadi PT-VMZ7ST tampil dengan lensa di kiri
dilihat dari belakang, padahal di gambar resmi lensanya di kanan saat instal desktop. Sekarang data fisik
diambil per model dari `lib/data/badan-proyektor.json` (gambar dimensi & buku petunjuk pabrikan):

| Model | Badan (mm) | Sumbu lensa dari tengah, dilihat dari depan | Intake / exhaust |
|---|---|---|---|
| PT-VMZ7ST / VMZ6ST | 414 × 120 × 424 | 88 kiri, tinggi 64 | kiri (sisi lensa) / kanan |
| PT-MZ882 Series | 561 × 190 × 437 | tengah, tinggi 87 | depan / belakang |
| PT-VMZ71 Series | 399 × 115 × 348 | 95,5 kiri, tinggi 64 | kiri / kanan |
| PT-TMZ400 | 349 × 88 × 370 | 57,5 kiri, tinggi 48 | kiri / kanan |
| Vivitek DH2360Z-ST / DH2361Z-ST / DW2350Z-ST | 354 × 124 × 294 | 89,5 **kanan**, tinggi 71 (diukur dari gambar manual) | kanan (sisi lensa) / kiri |

- Mode ceiling membalik badan, jadi lensa & vent ikut pindah sisi.
- Model di luar daftar: Pustaka › Proyektor punya isian **Badan fisik** (lebar / tinggi / panjang, sumbu lensa,
  intake, exhaust) dan panel badan di Desain 3D tetap bisa diisi manual.
- Desain lama: tombol **Terapkan data brosur** muncul bila isian badan beda dari pustaka.
- Template ikut badan asli: tata letak tim tidak digeser. Imersif lantai jadi **2 unit** PT-MZ882 + ET-ELU20, karena
  1 unit dengan tonjolan lensa asli 275 mm tidak menutup lantai 6 × 6 m tanpa menembus plafon.
- **Simulator Opsi 2** (keputusan pemilik): dengan badan asli PT-MZ882, P2 & P3 menghalangi 15,7% sinar P1
  (13,3% terlihat pilot). P1 (layar kiri) digeser **31,7 cm ke kiri** ke arah layarnya - tinggi, jarak & titik
  bidik tetap. Semua 5 proyektor 0% bayangan, layar tertutup 100%, blending 32,4%. Rentang aman geseran 19-47 cm,
  jadi dipilih tengahnya agar tahan toleransi pasang.
- **Cahaya nyata di simulator** (permintaan pemilik): template Opsi 2, 3 & 4 tidak lagi menyalakan "Mask ke bidang".
  Cahaya yang lewat tepi layar bola kini tampak jatuh ke dinding & lantai, tidak dipotong di bibir layar. Mask tetap ada
  sebagai pilihan per proyektor (simulasi masking media server). Desain tim "Simulator Pesawat 225° · Opsi 2" di server
  diganti lewat menu Simpan sebagai / ganti jadi **v3** (badan brosur, P1 digeser, tanpa Mask); v1 & v2 tetap di riwayat.
  Desain server Opsi 3 (v3), Opsi 4 (v3) & kedua Opsi 4 Rev (v3 Admin, v4 Ferdinan) juga dimatikan Mask-nya lewat
  aplikasi. Saat dibuka, aplikasi membalik badan proyektor lama ke pasang Ceiling dan menggeser badannya 10-16 cm agar
  titik lensa, pusat optik & arah sinar tetap sama persis (dicek); gambar di layar tidak berubah. Opsi 1 & "Layar 225°
  6 proyektor" masih ber-Mask (belum diminta).
- Uji: `uji/desain3d-badan-resmi.ts` (30), `uji/desain3d-bayangan-proyektor.ts` (47).

## Dicatat untuk nanti (📝)

1. ✅ **Polling berkala** (aturan hemat egress): Ticketing, panel notifikasi, KPI & Analytics sudah berhenti saat
   tab tersembunyi. Desember 2026: chat Request Design, Kelas Eksternal, Layar Host & ruang tunggu kelas ikut
   dilewati saat tab tersembunyi (`lib/tampilan/tab-tampak.ts`).
2. **`select('*')`**: Learning Center 16, Request Schedule 8, Ticketing 6, Tech Note 5, Piket 5,
   Incentive 4 titik. Mengganti ke kolom eksplisit menghemat egress tapi berisiko memutus field yang
   dipakai; dikerjakan per menu dengan uji.
3. Ekspor daftar Tech Note & Learning Center.
4. Pustaka brosur belum ada: PT-LMX460 (halaman resmi tidak ditemukan) & Epson. Pergeseran lensa horizontal
   PT-VMZ7ST di data lensa 35% vs spesifikasi ±20% perlu dicek ulang.
