# Panduan pemasangan

## Peran setiap layanan

| Layanan | Menyimpan | Diperbarui |
|---|---|---|
| GitHub | Kode sumber dan berkas migrasi | Setiap `git push` |
| Vercel | Hasil build aplikasi | Otomatis: `main` menjadi Production, cabang lain menjadi Preview |
| Supabase | Data, skema, dan berkas unggahan | Manual, melalui SQL Editor atau `supabase db push` |

Mengirim kode ke GitHub tidak mengubah basis data. Perubahan skema ditulis sebagai berkas di
`supabase/migrations/` dan dijalankan terpisah.

## Alur rilis

1. Kerjakan perubahan di cabang tersendiri.
2. Kirim cabang ke GitHub. Vercel membuat alamat Preview untuk diperiksa.
3. Buat pull request. CI menjalankan pemeriksaan tipe, lint, tes, dan build.
4. Jalankan migrasi yang diperlukan di Supabase.
5. Gabungkan ke `main`. Vercel menerbitkannya ke Production.

Untuk kembali ke versi sebelumnya, buka Vercel → Deployments, pilih deployment terakhir yang
baik, lalu **Promote to Production**.

## Pemasangan baru

### 1. Supabase

1. Buat proyek baru.
2. Jalankan berkas di `sql/full-schema/` sesuai urutan pada
   [sql/full-schema/README.md](sql/full-schema/README.md).
3. Buat bucket Storage yang diperlukan.
4. Catat URL proyek, kunci `anon`, kunci `service_role`, dan JWT secret.

### 2. Vercel

1. Impor repositori sebagai proyek baru.
2. Isi variabel lingkungan di Project Settings → Environment Variables. Contoh lengkap ada di
   `.env.example`.

   | Variabel | Wajib | Keterangan |
   |---|---|---|
   | `NEXT_PUBLIC_SUPABASE_URL` | Ya | Alamat proyek Supabase |
   | `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Ya | Kunci `anon` |
   | `SUPABASE_SERVICE_ROLE_KEY` | Ya | Kunci server |
   | `SUPABASE_JWT_SECRET` | Ya | Penanda tangan token data pengguna |
   | `NEXT_PUBLIC_APP_URL` | Ya | Alamat publik platform, dipakai di tautan notifikasi |
   | `CRON_SECRET` | Ya | Minimal 32 karakter acak, untuk tugas terjadwal |
   | `NEXT_PUBLIC_SUPABASE_SERVICES_URL` | Tidak | Basis data Team Services |
   | `NEXT_PUBLIC_SUPABASE_SERVICES_ANON_KEY` | Tidak | Basis data Team Services |
   | `SUPABASE_SERVICES_SERVICE_ROLE_KEY` | Tidak | Basis data Team Services |
   | `FONNTE_TOKEN` | Tidak | WhatsApp; dapat diisi di Admin Panel |
   | `TELEGRAM_BOT_TOKEN` | Tidak | Telegram; dapat diisi di Admin Panel |
   | `GEMINI_API_KEY` | Tidak | Fitur AI; dapat diisi di Admin Panel |
   | `MONITOR_TOKEN` | Tidak | Pemantauan eksternal |
   | `REQUIRE_SERVICE_ROLE` | Tidak | `true` menolak berjalan tanpa kunci server |

3. Deploy, lalu pastikan kedua tugas di `vercel.json` aktif pada menu Cron Jobs.

Setiap pemasangan memakai kunci sendiri. Kunci dari pemasangan lain tidak dipakai ulang.

## Tes peramban

Tes membuka semua menu dengan akun uji yang hanya memiliki hak lihat.

```bash
cd e2e
npm install
npx playwright install chromium
E2E_BASE_URL=https://alamat-platform npx playwright test
```

Isi `E2E_USERNAME` dan `E2E_PASSWORD` untuk menjalankan bagian menu. Tanpa keduanya hanya
halaman publik yang diperiksa.

## Pemantauan

| Endpoint | Akses | Isi |
|---|---|---|
| `GET /api/health` | Publik | `{ ok, waktu }`, tanpa menyentuh basis data |
| `GET /api/monitor` | `Authorization: Bearer <MONITOR_TOKEN>` | Keadaan basis data, tugas terjadwal, dan galat 24 jam terakhir |

Contoh jawaban `/api/monitor`:

```json
{
  "ok": true,
  "waktu": "2026-10-17T03:00:00.000Z",
  "db": { "ok": true, "latency_ms": 42 },
  "cron": {
    "escalate": { "last_success_at": "…", "last_run_at": "…", "last_ok": true },
    "digest": { "last_success_at": "…", "last_run_at": "…", "last_ok": true }
  },
  "errors": { "last_24h": 5 },
  "version": "fac7dfb"
}
```

- `ok` bernilai benar bila basis data menjawab dalam 5 detik.
- `errors.last_24h` menghitung galat yang muncul di layar pengguna, bukan galat server.
- `null` berarti nilai belum tercatat atau tidak terbaca.
- Jawaban tidak memuat data pribadi atau isi pekerjaan.

Buat token dengan `openssl rand -hex 32`, isi di Vercel dan di sisi pemantau, lalu deploy
ulang. Token yang lebih pendek dari 32 karakter ditolak. Batas laju dapat ditambahkan melalui
Vercel Firewall untuk alamat `/api/monitor`.

## Rilis Android

APK dibangun dan diterbitkan oleh `.github/workflows/android.yml`.

1. Naikkan `versionCode` dan `versionName` di `android/version.properties`.
2. Gabungkan ke `main`.
3. Workflow membangun APK bertanda tangan, mengunggahnya ke bucket `aplikasi-android`, dan
   mencatatnya di tabel `rilis_android`. Aplikasi yang sudah terpasang menampilkan ajakan
   pembaruan.

Tanpa kenaikan `versionCode` tidak ada yang diterbitkan. Unggah manual tetap tersedia di
Admin Panel → Aplikasi Android.

| Secret GitHub | Isi |
|---|---|
| `ANDROID_KEYSTORE_BASE64` | Keystore rilis dalam bentuk base64 |
| `ANDROID_KEYSTORE_PASSWORD` | Kata sandi keystore dan kunci |
| `SUPABASE_URL` | Alamat proyek Supabase |
| `SUPABASE_SERVICE_ROLE_KEY` | Kunci server untuk menerbitkan rilis |

Tanpa secret keystore, workflow hanya membuat APK debug yang tidak dapat dipasang di atas
versi sebelumnya. Simpan salinan keystore di tempat aman: bila hilang, semua pengguna harus
memasang ulang aplikasi.
