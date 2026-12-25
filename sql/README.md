# Berkas SQL

| Lokasi | Dijalankan oleh | Boleh diubah susunannya |
|---|---|---|
| `supabase/migrations/` | Supabase CLI, berurutan | Tidak. Nama berkas dicatat basis data |
| `sql/` | Administrator, melalui SQL Editor | Ya |

Perubahan skema yang berlaku untuk semua lingkungan ditulis di `supabase/migrations/`.
Pemeriksaan dan perbaikan satu kali ditulis di `sql/`. Berkas tidak dipindahkan dari `sql/`
ke `supabase/migrations/`, karena CLI akan menjalankannya sebagai migrasi baru.

## Isi folder

| Folder | Isi |
|---|---|
| `pemeriksaan/` | Hanya membaca, aman dijalankan kapan saja |
| `keamanan/` | Row Level Security, penguncian tabel dan kolom |
| `identitas/` | Pemetaan nama ke UUID pengguna |
| `insentif/` | Skema dan pengaturan insentif |
| `learning-center/` | Soal, penilaian, dan unggahan jawaban |
| `project-progress/` | Struktur Project Progress |
| `routing/` | Alur persetujuan dan penugasan |
| `fitur/` | Perubahan satu kali untuk fitur lain |
| `rollback/` | Pembatalan migrasi, dinamai menurut nomor migrasinya |
| `full-schema/` | Skema lengkap untuk pemasangan dari kosong |

## Mengetahui berkas yang sudah diterapkan

Migrasi dicatat otomatis oleh CLI. Untuk folder `sql/`, jalankan
`pemeriksaan/urutan-penerapan.sql` satu kali; berkas ini membuat tabel `sql_diterapkan`.

```sql
SELECT tandai_semua_skema();        -- basis data yang sudah berjalan
SELECT tandai('nama-berkas.sql');   -- setelah menjalankan berkas baru
```

Untuk memeriksa keadaan basis data, mulai dari `pemeriksaan/periksa-menyeluruh.sql`.

## Berkas yang berdampak besar

| Berkas di `keamanan/` | Syarat dan akibat |
|---|---|
| `lock-credentials-rls.sql` | `SUPABASE_SERVICE_ROLE_KEY` harus sudah terpasang dan aplikasi sudah dideploy ulang. Bila belum, semua login gagal |
| `unlock-credentials-rls.sql` | Pembatalan darurat untuk berkas di atas |
| `lock-users-privileged-columns.sql` | Membekukan kolom peran dan hak akses dari kunci `anon` |
| `lock-incentive-splits-rls.sql` | Menutup pembagian insentif dari kunci `anon` |
| `rls-nyalakan.sql` | Menyalakan RLS per tabel: `SELECT nyalakan_rls('tickets')`. Pembatalan: `SELECT matikan_rls('tickets')` |
| `rls-project-progress.sql` | Dijalankan setelah `/api/auth/db-token-check` menyatakan siap |

## Pemetaan identitas

Berkas di `identitas/` mengisi kolom UUID di samping kolom nama. UUID dipakai untuk
pencocokan dan hak akses, sedangkan nama dipakai untuk tampilan dan riwayat. Urutannya:

1. `identitas-uuid.sql`: memetakan nama yang cocok persis dengan satu akun.
2. `identitas-uuid-lanjutan.sql`: melengkapi melalui tautan antar baris dan penyamaan ejaan.
3. `identitas-uuid-usulan.sql`: menyusun usulan untuk nama yang belum terpetakan.
4. `SELECT setujui('…')` atau `identitas-uuid-putuskan.sql`: menyetujui usulan.
5. `identitas-uuid-terapkan.sql`: menulis usulan yang disetujui.

Nama yang dimiliki lebih dari satu akun tidak dipetakan otomatis dan tetap bekerja melalui
pencocokan nama.

## Ketentuan

- Beberapa nomor migrasi dipakai dua kali, misalnya `001`, `002`, dan `071`. Nama berkas
  tersebut tidak boleh diganti, karena CLI akan menjalankannya ulang.
- SQL Editor hanya menampilkan hasil perintah terakhir. Gabungkan pemeriksaan dengan
  `UNION ALL` supaya semua hasil terlihat.
- Tulis di awal berkas: yang diubah, syarat menjalankan, dan cara membatalkan.
