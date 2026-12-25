# Prosedur penggantian kunci Supabase

Kunci diganti bila ada dugaan terbuka, saat orang yang memegangnya berganti, dan secara
berkala. Nilai kunci tidak dikirim lewat chat, email, atau tiket, dan tidak pernah disimpan
di repositori.

## Dampak

| Hal | Keterangan |
|---|---|
| Waktu henti | Sekitar 5 sampai 10 menit, dari pembuatan kunci baru sampai deploy ulang selesai |
| Data | Tidak ada data yang hilang atau berubah |
| Pengguna | Tetap masuk. Halaman yang tampak kosong cukup dimuat ulang |
| Aplikasi Android | Tidak perlu dibuat ulang |
| WhatsApp, Telegram, push | Tidak terpengaruh karena memakai token terpisah |

Kerjakan di luar jam kerja. Siapkan pengelola kata sandi serta akses pemilik ke Supabase dan
Vercel sebelum mulai.

## Langkah

1. **Supabase**: Project Settings → JWT Keys → buat JWT secret baru. Tiga nilai berubah
   bersamaan: JWT secret, kunci `anon`, dan kunci `service_role`. Kunci lama langsung tidak
   berlaku, jadi lanjutkan segera ke langkah berikutnya.
2. **Vercel**: Project Settings → Environment Variables, perbarui untuk Production dan Preview:

   | Variabel | Nilai |
   |---|---|
   | `SUPABASE_JWT_SECRET` | JWT secret |
   | `NEXT_PUBLIC_SUPABASE_ANON_KEY` | kunci `anon` |
   | `SUPABASE_SERVICE_ROLE_KEY` | kunci `service_role` |

3. **Vercel**: Deployments → deployment Production teratas → Redeploy tanpa *build cache*.
   Kunci `NEXT_PUBLIC_*` ditanam saat build, sehingga deploy ulang wajib dilakukan.
4. **Supabase SQL Editor**: perbarui salinan yang dipakai fungsi basis data.

   ```sql
   UPDATE rahasia_integrasi SET nilai = '<kunci service_role baru>'
   WHERE kunci = 'supabase.service_role_key';
   ```

5. **GitHub**: perbarui secret `SUPABASE_SERVICE_ROLE_KEY` di Settings → Secrets and
   variables → Actions bila penerbitan APK otomatis dipakai.

## Verifikasi

1. Masuk dari jendela baru. Dashboard harus berisi data.
2. Admin Panel → Kesehatan Sistem → Periksa ulang. Tidak boleh ada peringatan merah.
3. Buka `/api/auth/db-token-check` sebagai admin. Status 200 berarti JWT secret benar.

## Penanganan masalah

| Gejala | Penyebab | Tindakan |
|---|---|---|
| Semua halaman kosong setelah deploy | `SUPABASE_JWT_SECRET` atau kunci `anon` salah salin | Periksa kedua variabel, lalu Redeploy |
| Tidak bisa masuk | `SUPABASE_SERVICE_ROLE_KEY` salah | Perbaiki, lalu Redeploy |
| Hanya pengingat atau jadwal yang gagal | Langkah 4 terlewat | Jalankan perintah pada langkah 4 |

Kunci lama tidak dapat dikembalikan. Selesaikan langkah 2 sampai 4 dengan nilai baru.

## Pemeriksaan penyalahgunaan

Supabase → Logs → API Gateway: cari permintaan ke `/rest/v1/` dari alamat di luar Vercel dan
kantor, atau lonjakan pembacaan tabel `users` dan `user_credentials`. Bila ada indikasi, minta
semua pengguna mengganti kata sandi setelah kunci diganti.

## Kunci lain

Token WhatsApp, Telegram, dan AI diganti di penyedianya masing-masing, lalu dimasukkan di
Admin Panel → Integrasi.
