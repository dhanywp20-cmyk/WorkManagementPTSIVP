# File Master & License Manager — Panduan Pemilik

Dokumen ini untuk **pemilik platform** (server PTS IVP). Panduan untuk pelanggan ada di `docs/master/` dan ikut masuk ke ZIP sebagai `PANDUAN/`.

## 1. Server pemilik vs paket pelanggan

- **Server Anda** (repo ini, Vercel `work-management-ptsivp`) **tidak memakai lisensi sama sekali**: `lib/lisensi/mode.ts` berisi `WAJIB_LISENSI = false`, semua menu termasuk Database PTS aktif, tidak perlu env apa pun.
- **Paket pelanggan**: `buat-master.mjs` otomatis mengubah saklar menjadi `true`, sehingga platform pelanggan terkunci sampai kunci dipasang (halaman `/setup` saat pertama kali, lalu Admin Panel → Lisensi). **Piket Showroom** dan **Database PTS** khusus server Anda: tidak termasuk edisi mana pun dan tidak bisa dicentang di License Manager. Paket juga membuat proxy menjaga pindah menu (header RSC) yang di server Anda sengaja dilewati demi hemat.
- Platform **tidak bisa** menerbitkan lisensi. Penerbitan hanya lewat **License Manager** terpisah di laptop Anda.

| Barang | Disimpan di | Rahasia? |
|---|---|---|
| Kunci **privat** (`kunci-privat-lisensi.txt`) | Folder `RAHASIA-LISENSI-WM` + password manager. **Jangan** dipasang di server mana pun | **Ya.** Siapa pun yang memegangnya bisa membuat lisensi Enterprise sendiri |
| Kunci **publik** | `lib/lisensi/kunci-publik.ts` (ikut kode) | Tidak |

### Mengganti pasangan kunci (bila kunci privat bocor)

```bash
npx tsx scripts/lisensi/buat-pasangan-kunci.ts "<folder di luar repo>"
```

Tempel kunci publik baru ke `lib/lisensi/kunci-publik.ts`, buat ulang License Manager .exe (langkah di bagian 2) dan pasang ulang dengan kunci privat baru, buat file master baru, lalu terbitkan ulang **semua** lisensi pelanggan — kunci lama otomatis tidak berlaku.

## 2. License Manager (aplikasi .exe, offline)

File: `LICENSE-MANAGER\License-Manager-WM.exe` di samping folder `RAHASIA-LISENSI-WM` (di luar repo). Klik dua kali: jendela hitam kecil terbuka (biarkan selama dipakai) dan browser membuka `http://127.0.0.1:8790`. Tidak butuh internet. Hanya bisa dibuka dari laptop itu sendiri.

Tampilannya mengikuti platform Anda: halaman login memakai cover yang sama (gedung, logo, warna), dashboard memakai tema Matte. Logo, foto gedung, dan huruf ikut di dalam .exe, jadi tetap tampil tanpa internet. Bila logo/foto di `public/` diganti, buat ulang .exe.

Pertama kali Windows bisa menampilkan "Windows protected your PC" karena file belum bertanda tangan: klik **More info → Run anyway**.

1. **Pasang (sekali)**: buat nama pengguna + password (min. 10 karakter, huruf dan angka), lalu pilih `kunci-privat-lisensi.txt`. Kunci dicek harus pasangan kunci platform, lalu disimpan **terenkripsi dengan password** di folder `data-license-manager` di samping .exe. Tanpa password, isinya tidak bisa dibuka walau foldernya disalin orang.
2. **Masuk**: setiap membuka aplikasi wajib login. 5 kali salah password → terkunci 30 detik, berlipat sampai 15 menit. Sesi terkunci sendiri setelah 20 menit tidak dipakai atau saat tab ditutup.
3. **Terbitkan**: jenis **Penuh / Demo**, edisi **Lite / Professional / Enterprise**, **Menu yang tampil** (terisi otomatis sesuai edisi; ubah centangnya untuk lisensi custom), **Alat AV Solution Tools yang dibuka** (muncul bila menu AV Solution Tools dicentang, lihat di bawah), nama pelanggan, domain, masa berlaku **1 / 2 / 3 tahun / Custom bulan / Custom hari / Seumur hidup** (seumur hidup tidak tersedia untuk Demo) → **Terbitkan kunci**. Setiap kunci diverifikasi ulang sebelum disimpan.
4. **Salin pesan untuk pelanggan**: kunci + cara memasang, siap dikirim lewat WA/email.
5. **Riwayat**: tersimpan terenkripsi di folder data. **Ekspor Excel (CSV)** untuk laporan, **Backup riwayat** (JSON), **Pulihkan backup** (backup dari versi HTML lama juga bisa; kunci palsu otomatis ditolak), **Perpanjang** mengisi ulang form dari lisensi lama.
6. **Periksa kunci**: tempel kunci dari pelanggan untuk melihat isi dan keasliannya.
7. **Pengaturan**: **ganti port** bila bentrok dengan aplikasi lain (browser pindah ke alamat baru, port tersimpan untuk pembukaan berikutnya) dan **ganti password**. Bila saat dibuka port sudah dipakai aplikasi lain, jendela hitam menanyakan nomor port lain. Bisa juga dijalankan dengan `License-Manager-WM.exe --port 8800`.

Backup: salin folder `LICENSE-MANAGER` (termasuk `data-license-manager`) ke flashdisk bersama `RAHASIA-LISENSI-WM`. Lupa password = hapus folder `data-license-manager` lalu pasang ulang dengan file kunci privat (riwayat dipulihkan dari backup JSON).

**Membuat ulang .exe** (setelah kode License Manager diubah), dari folder repo:

```bash
node scripts/lisensi/manager/bangun-exe.mjs --keluar "<folder LICENSE-MANAGER>"
```

Kode sumbernya di `scripts/lisensi/manager/` dan tidak ikut file master pelanggan.

Masa berlaku dihitung termasuk hari terbit: Demo 30 hari yang terbit 8 Nov berlaku sampai 7 Des pukul 23.59 WIB; 1 tahun dari 8 Nov 2026 berlaku sampai 7 Nov 2027. Kunci lama berisi edisi `pro` otomatis dibaca sebagai Enterprise.

**Alat AV Solution Tools per lisensi.** Setiap alat dicentang sendiri: Desain 3D Ruang, Immersive & Blending, LED Configurator, Kalkulator AV, Single Line Diagram, Product Comparison, Checklist Barang, Pustaka. Tiga alat bertanda **Kuncian** (Immersive & Blending, LED Configurator, Product Comparison) tidak tercentang kecuali Anda mencentangnya; lisensi lama tanpa daftar alat membuka alat umum saja. Immersive & Blending mencakup template Desain 3D Immersive room, Mapping lengkung / cembung / objek, Simulator 225°, susun blending & area blending di kanvas, serta panel Blending di Kalkulator AV → Proyektor. Alat yang tidak dibuka hilang dari menu, tautan Request Design / Project Progress / kirim ke Checklist ikut disembunyikan, dan API LED (`/api/tools-team/referensi-led`) serta Product Comparison (`/api/tools-team/perbandingan`) ditolak proxy. Penguncian ini lewat lisensi: kodenya tetap ada di ZIP (satu ZIP untuk semua pelanggan).

**Lewat terminal** (alternatif):

```bash
npx tsx scripts/lisensi/terbitkan.ts --privat "<berkas kunci privat>" --pelanggan "PT Contoh" --edisi professional --domain wm.contoh.com --tahun 1 [--bulan 6 | --hari 30] [--modul ticket-troubleshooting,tools-team] [--fitur-av 3d,av,sld,cekbarang,pustaka,immersive,led,banding] [--demo]
```

Lisensi bersifat **offline**: tidak bisa dicabut sebelum tanggal berakhir. Untuk pelanggan berlangganan, beri tanggal berakhir dan terbitkan kunci baru saat perpanjangan.

## 3. Membuat file master

**Dari laptop, sekali jalan** (butuh PostgreSQL client 17+):

```bash
node scripts/pemilik/buat-file-lokal.mjs
```

Skrip meminta connection string *Session pooler* dan password (tidak tampil di layar), lalu membuat di `hasil-master/` (tidak ikut git):

- `wm-backup-asli-<tanggal>.zip` — backup penuh server pemilik: seluruh data, foto Storage, skema asli, kode sumber, `PULIHKAN.txt`
- `work-management-master-<tanggal>.zip` — file master untuk pelanggan (aplikasi + skema kosong + data demo)

**GitHub Actions**: tab **Actions** → **Buat file master** → **Run workflow** → isi label versi (butuh secret `SUPABASE_DB_URL` & `BACKUP_PASSPHRASE`). Hasilnya artifact berisi ZIP terenkripsi. Buka dengan:

```powershell
gpg --decrypt -o work-management-master-<versi>.zip work-management-master-<versi>.zip.gpg
```

### Paket dengan menu tertentu

Tambahkan `--menu` saat membuat paket bila pelanggan hanya boleh punya menu tertentu, walau kemudian diberi lisensi edisi lebih tinggi:

```bash
node scripts/master/buat-master.mjs --skema <folder> --menu ticket-troubleshooting,reminder-schedule,daily-report,tools-team
```

Pilihan menu: `ticket-troubleshooting`, `reminder-schedule`, `daily-report`, `unit-movement`, `project-progress`, `summary-project`, `request-design-project`, `form-bast`, `tech-note`, `kpi-team`, `tools-team`, `learning-center`, `incentive-pts`, `integrasi`. Menu yang tampil = irisan lisensi dan paket. Menu di luar itu tidak muncul di sidebar, lonceng, kartu dasbor, pencarian, maupun pintasan, dan jalurnya ditolak proxy. Kodenya masih ada di dalam ZIP; pembuangan fisik per menu masuk tahap pembuat paket berikutnya. Nama setiap menu bisa diganti pelanggan di Admin Panel → Nama Menu.

### Isi ZIP vs repo

| Ikut | Tidak ikut |
|---|---|
| Kode aplikasi (saklar lisensi menyala), `public/`, `scripts/master/buat-admin.mjs`, `vercel.json`, `.env.example` | `.github/`, `docs/` (audit internal), `sql/`, `arsip/`, `android/`, `e2e/`, `uji/`, `scripts/` lain (pembuat paket, License Manager), `supabase/migrations/` |
| `database/INSTAL-DATABASE-LENGKAP.sql` (satu file, tanpa data, kunci & ref project diganti placeholder) + `DATA-DEMO.sql` | Data basis data, file `.env*`, kunci privat |
| `PANDUAN/` dari `docs/master/` | Menu **Database PTS** beserta tautan OneDrive pemilik |

Pembuatan dibatalkan otomatis bila masih ditemukan JWT, kunci rahasia Supabase, kunci privat, tautan OneDrive pemilik, tulisan **DWP**, nama **IndoVisual**, atau gambar `IVP_Background`.

### Merek pemilik di paket jual

Server pemilik tidak berubah: logo, foto gedung, "IndoVisual Professional Tools", "Created by DWP", dan penyetuju dokumen "DWP" tetap seperti sekarang. Pembersihan hanya terjadi saat ZIP dibuat, diatur di `scripts/master/netral.mjs`:

| Di server pemilik | Di paket jual |
|---|---|
| Logo WorkFlow, favicon & ikon aplikasi | Logo contoh tiga batang biru (`scripts/master/merek-contoh/`) |
| Foto gedung kantor (login & huruf besar), `IVP_Background.png` | Ilustrasi gedung kantor contoh, `latar-dasbor.webp` |
| Watermark SLD IndoVisual | Watermark contoh "Work Management Platform" |
| Kredit "Created by DWP", penyetuju SLD/LED "DWP" | Kosong; pembeli mengisi di Pengaturan Merek |
| Nama perusahaan IndoVisual, portal "PTS Portal", huruf login "PTS" | "Perusahaan Anda", "Portal Tim", huruf "WM" |
| Judul tab "Dashboard PTS IVP - IndoVisual", footer cetak tiket/request/LED, header KPI "INDOVISUAL GROUP", prompt asisten AI | Judul netral; header KPI memakai Nama Perusahaan dari Pengaturan Merek |
| Token integrasi `dwp_…` | `wm_…` |
| Tipe tim "Team PTS IVP / MVI / UMP" (label PTS IVP…) | "Team PTS A / B / C" (label PTS A…) |
| Brand MVI (House Brand) / IVP (Global Brand) di Ticket, Request, Jadwal, Incentive | Brand B (House Brand) / Brand A (Global Brand) |
| Divisi sales bawaan IVP, MVI, MLDS, UMP, OSS, IOC…, SGP…, VISIONMEDIA… | Divisi contoh A, B, C, D, E, Enterprise, Retail, Proyek, Cabang… |
| Judul ekspor & pesan WA "— PTS IVP", "Work Management PTS IVP", tanda tangan "Manager PTS IVP" | Tanpa PTS IVP |
| "Microvision" di contoh isian & daftar merek bawaan, nama karyawan di keterangan Atasan | Brand B / dihapus / nama contoh |
| Katalog proyektor pabrikan Panasonic, Epson, Vivitek & data badan proyektor (`lib/data/*.json`, ±2 MB) | Katalog kosong (`scripts/master/merek-contoh/*-kosong.json`); saklar `KATALOG_PABRIKAN` di `lib/av/proyektor/katalog-pabrikan.ts` dimatikan sehingga tombol pilih katalog pabrikan hilang. Pelanggan mengisi proyektor di Pustaka (form atau impor Excel) |

Nama penyetuju dokumen SLD & LED kini diatur di **Pengaturan Merek → Nama Penyetuju Dokumen**. Di server pemilik bawaannya tetap "DWP".

Bila menambah tulisan baru yang menyebut DWP atau IndoVisual di kode, `npm test` (`uji/paket-netral.ts`) langsung gagal. Tambahkan penggantinya di `GANTI_TEKS` dalam `netral.mjs`.

Kode tim, brand, dan divisi diganti dengan satu tabel yang sama di seluruh paket: kode program, skema database (`INSTAL-DATABASE-LENGKAP.sql`, termasuk constraint `incentive_brand_scope`), dan data demo. Aturannya ada di `GANTI_POLA` dalam `netral.mjs`:

| Kode pemilik | Kode di paket |
|---|---|
| IVP | A |
| MVI | B |
| UMP | C |
| MLDS | D |
| OSS | E |

Awalan "Team PTS" dan "PTS" dipertahankan karena dipakai fungsi KPI database (`team_type LIKE 'Team PTS%'`) dan alur pendaftaran akun. Nama tabel/kolom database (mis. `division_ivp_mappings`, `ivp_id`) dan nama berkas kode (mis. `TabIVP.tsx`) juga tidak diubah: keduanya hanya nama internal yang tidak tampil di layar.

`npm test` gagal bila kode baru menulis IVP, MVI, UMP, MLDS, nama divisi pemilik, Microvision, atau nama karyawan yang lolos dari aturan itu.

### Tampilan paket jual: template Studio

Paket jual tidak memakai tampilan platform pemilik. Saklar `TEMA_EDISI` di `lib/merek/tema-edisi.ts` bernilai `'utama'` di server pemilik dan diganti menjadi `'studio'` oleh `netral.mjs` saat ZIP dibuat. Yang berbeda bukan hanya warna, tetapi juga susunannya:

| Platform pemilik (utama) | Paket jual (Studio) |
|---|---|
| Login: gradasi biru + foto gedung, kartu formulir di kanan | Login: formulir tanpa kartu di kiri (tab bergaris bawah), panel zamrud di kanan berisi judul, alur kerja bernomor & modul; tanpa foto gedung |
| Dashboard: header penuh di atas, sidebar & panel isi mengambang bersudut besar | Dashboard: sidebar putih setinggi layar (logo & nama platform di puncaknya), bilah atas tipis berisi lokasi halaman (Portal / Modul) & kolom pencarian lebar, isi rata di atas kanvas |
| Gaya "Dark" (navy, aksen merah) & "Matte" (bingkai navy, panel putih) | Gaya "Gelap" (grafit kehijauan) & "Terang" (putih, aksen zamrud) |
| Kartu bergradasi, berbayang 3D & miring mengikuti kursor; agenda di kanan | Kartu putih rata bergaris 1px; kartu angka pertama blok zamrud pekat; agenda di kiri; tab bergaris bawah |
| HP: kepala & nav bawah navy dengan aksen emas | HP: bilah atas putih, kepala beranda zamrud, nav bawah putih dengan pil zamrud |
| Huruf Plus Jakarta Sans | Huruf Geist |

Bawaan warna & teks login Studio ada di `lib/merek/studio.ts`; pembeli tetap bisa mengubah semuanya di Pengaturan Merek (bagian tampilan berganti nama menjadi **Tampilan Terang & Gelap**). Gaya kerangka ada di `app/gaya/tema/studio.css` dan `app/gaya/login/login-studio.css`; semua aturannya diawali `html.tema-studio`, jadi tidak pernah berlaku di server pemilik (`uji/tema-studio.ts` memeriksa ini).

Untuk melihat template Studio di komputer sendiri tanpa membuat ZIP, tambahkan `NEXT_PUBLIC_PRATINJAU_STUDIO=1` ke `.env.local`, lalu jalankan ulang `npm run dev`. Jangan pasang variabel ini di server pemilik.

## 4. Backup penuh platform pemilik

Workflow **Backup basis data mingguan** (Senin 02.00 WIB) menyimpan dua berkas terenkripsi di satu artifact (butuh secret `SUPABASE_DB_URL` & `BACKUP_PASSPHRASE`):

- `wm-db-YYYYMMDD.dump.gpg` — seluruh skema `public` + data
- `wm-db-YYYYMMDD-kode.tar.gz.gpg` — kode sumber pada komit yang sama

Cara restore: `docs/BACKUP-DB.md`. Foto Storage ikut di backup laptop (`buat-file-lokal.mjs`), tidak di workflow mingguan.

## 5. Batas perlindungan

Lisensi mencegah kunci dipakai di server/domain lain dan membuka menu sesuai edisi. Karena ZIP berisi **kode sumber**, pelanggan yang mengubah kode bisa saja melewati pemeriksaan — lindungi juga dengan **kontrak lisensi**. Simpan repo GitHub dalam mode **Private** sebelum menjual: selama repo publik, siapa pun bisa mengunduh kodenya langsung.
