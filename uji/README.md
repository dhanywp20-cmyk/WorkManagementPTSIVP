# Tes

Tes di folder ini berjalan tanpa jaringan dan tanpa basis data. Nilai lingkungan yang
diperlukan diisi otomatis dengan nilai palsu.

```bash
npm test                              # semua tes
npm test -- insentif-rev3 kuis-live   # tes tertentu
```

Setiap berkas adalah program mandiri: mencetak hasil per pemeriksaan dan keluar dengan kode
selain nol bila ada yang gagal. Berkas `.ts` dijalankan dengan `tsx`, berkas `.mjs` langsung
dengan Node.

## Cakupan

| Bidang | Berkas |
|---|---|
| Hak akses dan keamanan | `keamanan-api`, `keamanan-halaman`, `dua-faktor`, `lingkup-project`, `cari-reminder`, `telegram-privasi`, `pimpinan`, `sesi-*` |
| Insentif dan KPI | `insentif-*`, `incentive-*`, `supervisor-jadi-pic`, `support-rekap`, `tahun-support`, `kpi-*`, `atasan-*` |
| Request project | `request-lampiran` |
| Ticketing dan jadwal | `tiket-*`, `eskalasi-*`, `jadwal-*`, `alur-status-ticket` |
| Learning Center | `kuis-*`, `kelas-eksternal`, `peringkat-quiz`, `sertifikat`, `urutan-soal` |
| Desain 3D dan AV | `desain3d*`, `led-*`, `av-*`, `proyektor-*`, `sld*` |
| Notifikasi | `notif*`, `briefing-pagi`, `otp-reset-kanal` |
| Tampilan | `tema-*`, `tampilan-*`, `modal-seragam`, `status-seragam`, `bingkai-login` |
| Struktur kode | `struktur-kode`, `batas-lib-app`, `batas-modul`, `pecah-berkas-aman` |
| Paket pelanggan | `master`, `lisensi`, `license-manager`, `paket-*` |

## Menulis tes

1. Letakkan aturan yang diuji di `lib/` sebagai fungsi murni, lalu impor fungsi itu di tes.
2. Uji kasus yang benar, kasus batas, dan kasus yang harus ditolak.
3. Untuk perbaikan masalah, pastikan tes gagal sebelum perbaikan diterapkan.
4. Gunakan nama dan angka buatan. Data pelanggan atau karyawan tidak dipakai di tes.
5. Pemeriksaan yang membaca kode sumber memakai `uji/bantu/sumber.ts` dan `uji/bantu/gaya.ts`.

Kebijakan Row Level Security diuji terpisah pada PostgreSQL lokal melalui
`scripts/uji-rls/jalankan.sh` dan `scripts/uji-rls/audit-insentif.mjs`. Tes peramban berada di `e2e/`.
