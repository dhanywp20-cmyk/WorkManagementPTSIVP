# 03 — Lisensi

Platform hanya berjalan dengan **kunci lisensi** dari penyedia. Kunci ditandatangani secara digital, diperiksa di server Anda sendiri, dan **tidak memerlukan koneksi internet** ke server penyedia.

## Isi kunci

| Data | Arti |
|---|---|
| Edisi | **Lite**, **Professional**, atau **Enterprise** (lihat tabel menu di `README.md`) |
| Menu custom | Daftar persis menu yang tampil, bila penyedia tidak memakai susunan edisi (opsional) |
| Pelanggan | Nama perusahaan pemegang lisensi |
| Domain | Alamat tempat platform boleh berjalan, mis. `wm.perusahaan.com`, `192.168.1.20`, `*.perusahaan.com`. Kosong = semua alamat |
| Jenis | **Penuh** atau **Demo** (uji coba dengan batas waktu; admin selalu melihat sisa hari demo) |
| Berlaku sampai | 1, 2, atau 3 tahun, sejumlah bulan, atau seumur hidup. Berakhir pukul 23.59 WIB |

Kunci tidak bisa diubah sendiri: perubahan satu huruf pun membuatnya tidak sah.

## Memasang kunci

| Keadaan | Cara |
|---|---|
| Server baru | Buka alamat platform. Halaman **Pemasangan** muncul: tempel kunci, isi nama perusahaan dan akun admin pertama |
| Server sudah berjalan (ganti, perpanjang, naik edisi) | Masuk sebagai admin → **Admin Panel → Lisensi** → tempel kunci → **Pasang kunci** |

Kunci diperiksa sebelum disimpan (tanda tangan, domain server ini, masa berlaku). Kunci yang salah ditolak dan kunci lama tetap dipakai.

Cara lama tetap didukung: environment `LISENSI_KUNCI` (Vercel → Redeploy, server lokal → restart). Bila variabel ini diisi, kunci dari Admin Panel tidak dipakai.

## Bila lisensi tidak aktif

Pengguna hanya bisa membuka halaman Dashboard dengan pemberitahuan merah; semua menu, data, dan API terkunci. Admin tetap bisa masuk untuk memasang kunci baru. Penyebab tertulis di Admin Panel → Lisensi:

| Pesan | Penyelesaian |
|---|---|
| Kunci lisensi belum dipasang | Pasang kunci di Admin Panel → Lisensi |
| Kunci lisensi rusak atau terpotong | Salin ulang seluruh kunci (diawali `WM1.`) |
| Kunci lisensi tidak sah | Kunci diubah atau bukan dari penyedia resmi; minta kunci baru |
| Kunci lisensi bukan untuk alamat server ini | Akses lewat domain yang terdaftar, atau minta kunci dengan domain baru |
| Masa lisensi sudah habis | Hubungi penyedia untuk perpanjangan, pasang kunci baru |
| Kunci lisensi tersimpan tidak bisa dibaca dari basis data | Periksa koneksi Supabase dan `SUPABASE_SERVICE_ROLE_KEY` |

Admin mendapat peringatan kuning **14 hari** sebelum lisensi berakhir. Data tidak pernah dihapus saat lisensi habis; semuanya kembali normal setelah kunci baru dipasang.

## Pindah server / ganti domain / naik edisi

Minta kunci baru ke penyedia dengan domain atau edisi yang baru, lalu pasang di Admin Panel → Lisensi. Tidak perlu instal ulang dan data tetap utuh.
