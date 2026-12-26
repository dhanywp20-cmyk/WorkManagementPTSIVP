# Skema lengkap

Lima berkas ini membangun seluruh struktur basis data pada proyek Supabase yang masih kosong.
Isinya diekspor dari basis data produksi pada 30 Agustus 2026. Perubahan sehari-hari tetap
ditulis di `supabase/migrations/`.

## Belum layak untuk pemasangan baru

Ekspor ini tertinggal dari produksi dan tidak terpasang utuh pada basis data kosong:

- 48 kunci asing gagal dibuat karena ditulis sebelum kunci utamanya.
- Beberapa tabel, kolom, dan fungsi yang dirujuk belum ada di dalam ekspor.
- Sebelas kebijakan yang dahulu terbuka tanpa login sudah diperketat mengikuti produksi, tetapi
  kebijakan lain masih memakai aturan per 30 Agustus 2026.

Buat ekspor baru dari basis data yang berjalan sebelum memasang di tempat lain:

```bash
DB_URL="postgresql://..." bash scripts/master/ekspor-skema.sh <folder-keluar>
```

## Urutan menjalankan

Nomor berkas menunjukkan jenis isinya, bukan urutan menjalankan. Fungsi harus tersedia
sebelum kebijakan RLS dibuat.

| Urutan | Berkas | Isi |
|---|---|---|
| 1 | `01_tables.sql` | Ekstensi dan tabel |
| 2 | `02_constraints.sql` | Kunci utama, kunci asing, dan batasan |
| 3 | `03_indexes.sql` | Indeks tambahan |
| 4 | `05_functions_triggers.sql` | Fungsi dan trigger |
| 5 | `04_rls.sql` | Row Level Security dan kebijakannya |

## Nilai yang harus diisi

Ganti tiga penanda berikut di `05_functions_triggers.sql` sebelum dijalankan:

| Penanda | Nilai |
|---|---|
| `<GANTI_SERVICE_ROLE_KEY>` | Kunci server proyek baru |
| `<GANTI_PROJECT_REF>` | Kode proyek Supabase |
| `<GANTI_FONNTE_TOKEN>` | Token WhatsApp |

Berkas yang sudah berisi nilai asli tidak boleh disimpan ke repositori. Fungsi baru membaca
kunci dari tabel `rahasia_integrasi`, bukan dari teks fungsi.

## Yang tidak termasuk

- Data, bucket Storage, dan pengaturan Auth.
- Migrasi setelah tanggal ekspor. Jalankan berkas `supabase/migrations/` yang lebih baru
  setelah kelima berkas di atas.
- Variabel lingkungan aplikasi. Daftarnya ada di [DEPLOYMENT.md](../../DEPLOYMENT.md).

Ekspor diperbarui menjelang rilis besar atau serah terima.
