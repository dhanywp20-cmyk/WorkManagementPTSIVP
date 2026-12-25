# Arsitektur

## Gambaran umum

```
Peramban / aplikasi Android
      │
      ▼
proxy.ts ──► pemeriksaan sesi, lisensi, dan pemasangan Content-Security-Policy
      │
      ├──► app/(portal)/…   halaman setelah login
      ├──► app/api/…        endpoint server
      └──► halaman publik   tautan berbagi, kelas eksternal, pemasangan awal
                 │
                 ▼
        Supabase: PostgreSQL (Row Level Security) dan Storage
```

Halaman membaca data langsung dari Supabase dengan token yang memuat identitas pengguna,
sehingga hak baca ditentukan oleh Row Level Security. Operasi yang memerlukan hak lebih
tinggi (kredensial, administrasi, integrasi, tugas terjadwal) hanya dijalankan di
`app/api` dengan kunci server.

## Susunan folder

| Folder | Isi |
|---|---|
| `app/(portal)/` | Halaman setelah login, satu folder per menu |
| `app/(portal)/_kerangka/` | Kerangka portal: halaman masuk, sidebar, header |
| `app/api/` | Endpoint server, satu folder per bidang |
| `app/kelas`, `app/checklist`, `app/project-progress`, `app/setup` | Halaman tanpa login portal |
| `app/gaya/` | Stylesheet, dipisah per bagian |
| `components/` | Komponen bersama: `ui`, `dialog`, `formulir`, `grafik`, `fitur`, `sistem` |
| `lib/` | Aturan bisnis dan akses data, satu folder per bidang |
| `supabase/migrations/` | Perubahan skema berurutan |
| `sql/` | Pemeriksaan dan perbaikan yang dijalankan manual |
| `uji/`, `e2e/` | Tes otomatis dan tes peramban |
| `scripts/` | Perkakas: `master` (paket pelanggan), `lisensi`, `impor`, `refaktor`, `uji-rls` |
| `android/` | Aplikasi Android |
| `arsip/` | Data sumber pabrikan yang diolah menjadi pustaka produk |

## Susunan satu menu

```
app/(portal)/<menu>/
  page.tsx                 titik masuk halaman
  _components/
    Konteks….tsx           data bersama satu menu
    hooks/                 pemuatan data dan aksi
    daftar/ detail/ modal/ tampilan, dikelompokkan menurut fungsi
```

Endpoint yang panjang memakai pola yang sama: `route.ts` mengatur alur, sedangkan
rinciannya berada di folder berawalan garis bawah di sebelahnya, misalnya
`app/api/cron/digest/_briefing/`.

## Aturan ketergantungan

- `app` boleh memakai `components` dan `lib`; `components` boleh memakai `lib`; `lib` tidak
  mengimpor dari `app`.
- Satu menu tidak mengimpor bagian dalam menu lain. Kode yang dipakai bersama dipindahkan
  ke `lib` atau `components`.
- Aturan yang menyangkut uang, hak akses, dan status ditulis sebagai fungsi murni di `lib`
  supaya bisa diuji tanpa peramban.

Aturan ini dijaga `uji/batas-lib-app.*` dan `uji/batas-modul.*`.

## Aturan struktur kode

| Aturan | Batas |
|---|---|
| Panjang berkas | 400 baris |
| Panjang fungsi atau komponen | 300 baris |
| Panjang baris | 300 karakter |
| Komentar | Hanya direktif alat; penjelasan ditulis di dokumentasi |

Berkas komponen memakai `PascalCase.tsx`, hook memakai `useNama.ts`, dan modul lain memakai
`kebab-case.ts`. Batas di atas diperiksa `uji/struktur-kode.mjs`. Berkas yang sudah melewati
batas sebelum aturan ini berlaku dicatat di `uji/data/struktur-baseline.json` dan tidak
boleh bertambah buruk.

```bash
node scripts/ukur-struktur.mjs
```

## Tugas terjadwal

| Tugas | Waktu (WIB) | Fungsi |
|---|---|---|
| `/api/cron/digest` | 06.00 setiap hari | Ringkasan harian lewat WhatsApp, Telegram, dan push |
| `/api/cron/escalate` | 08.00 setiap hari | Peringatan ticket yang melewati tenggat |
| `backup-db.yml` | Senin 02.00 | Pencadangan basis data terenkripsi |
| `e2e.yml` | Senin 08.00 | Tes peramban pada alamat produksi |

Jadwal di `vercel.json` dan GitHub Actions ditulis dalam UTC.
