# Ekspor basis data

Dipakai saat memindahkan platform ke proyek Supabase lain. Ekspor selalu diambil dari basis
data yang berjalan, bukan dengan menggabungkan berkas di folder `sql/`. Untuk pencadangan
rutin, lihat [BACKUP-DB.md](BACKUP-DB.md).

## Persiapan

Ambil alamat koneksi langsung (port 5432) dari Supabase → Project Settings → Database, lalu
simpan sebagai variabel supaya kata sandinya tidak tertulis di setiap perintah.

```bash
export DB_URL='postgresql://postgres:<kata-sandi>@db.<kode-proyek>.supabase.co:5432/postgres'
```

## Supabase CLI

```bash
supabase db dump --db-url "$DB_URL" -f schema.sql
supabase db dump --db-url "$DB_URL" --data-only -f data.sql
supabase db dump --db-url "$DB_URL" --role-only -f roles.sql
```

## pg_dump

```bash
pg_dump "$DB_URL" --schema=public --no-owner --no-privileges -f lengkap.sql
```

Pulihkan `schema.sql` terlebih dahulu, kemudian `data.sql`:

```bash
psql "$DB_URL_BARU" -f schema.sql
psql "$DB_URL_BARU" -f data.sql
```

Hasil ekspor memuat data pribadi. Simpan di tempat terenkripsi dan hapus setelah selesai.

## Memeriksa kelengkapan

Jalankan pada kedua basis data dan bandingkan hasilnya.

```sql
SELECT table_name, count(*) AS kolom
FROM information_schema.columns
WHERE table_schema = 'public'
GROUP BY table_name
ORDER BY table_name;
```

## Bagian lain yang ikut dipindahkan

| Bagian | Cara |
|---|---|
| Berkas di Storage | Salin per bucket melalui Storage API |
| Edge Functions | Deploy ulang ke proyek baru |
| Tugas `pg_cron` | Buat ulang di proyek baru |
| Variabel lingkungan | Isi ulang di Vercel sesuai [DEPLOYMENT.md](../DEPLOYMENT.md) |
| Kode aplikasi | Hubungkan repositori ke proyek Vercel baru |
