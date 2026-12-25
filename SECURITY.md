# Keamanan

Dokumen ini menjelaskan pengamanan yang diterapkan pada kode platform, batasannya, dan cara
melaporkan masalah. Rancangannya mengacu pada OWASP ASVS 5.0 tingkat 2. Platform ini belum
dinilai atau disertifikasi oleh pihak ketiga.

## Melaporkan masalah keamanan

Sampaikan secara tertutup kepada administrator platform atau pemilik repositori. Jangan
membuat issue publik dan jangan menyertakan data asli pengguna atau kunci akses.

## Data yang dilindungi

Akun dan hak akses, data pelanggan dan proyek, penilaian kinerja, nilai insentif, serta kunci
integrasi (WhatsApp, Telegram, AI).

## Pengamanan yang diterapkan

### Akun dan sesi

- Kata sandi disimpan sebagai hash bcrypt (cost 12).
- Percobaan masuk dibatasi: 5 kali gagal per akun atau 30 kali per alamat IP dalam 15 menit.
- Verifikasi dua langkah (TOTP) tersedia dan dapat diwajibkan untuk admin.
- Token sesi dibuat acak dan hanya hash SHA-256-nya yang disimpan di server. Cookie sesi
  memakai `HttpOnly`, `Secure`, dan `SameSite=Lax`, serta berlaku 30 hari.
- Bila database tidak dapat dihubungi, `/api/auth/session` membalas 503 tanpa data pengguna dan
  tanpa token. Akses tidak diberikan, dan sesi yang masih sah tidak dihapus. Balasan 401 hanya
  untuk sesi yang tidak ada, kedaluwarsa, atau akunnya belum aktif.
- Kode reset kata sandi berlaku 10 menit dan disimpan sebagai hash.

### Hak akses

- `proxy.ts` menolak permintaan tanpa sesi, kecuali pada daftar alamat publik yang ditulis
  secara eksplisit.
- Endpoint administrasi memeriksa peran di server melalui `lib/auth/penjaga-admin.ts`.
- Row Level Security di basis data memakai identitas dari token yang ditandatangani server.
  Token data berlaku 6 jam.
- Endpoint terjadwal dan pemantauan memakai token terpisah.

### Peramban

- Content-Security-Policy dengan nonce per permintaan: skrip inline tanpa nonce tidak
  dijalankan, objek dan bingkai dari situs lain ditolak.
- HSTS, `X-Frame-Options`, `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy`,
  dan `Cross-Origin-Opener-Policy` dikirim pada setiap respons.

### Rahasia dan pencatatan

- Kunci server hanya berada di variabel lingkungan atau tabel `rahasia_integrasi`, yang tidak
  dapat dibaca dari peramban.
- Perubahan data penting dicatat di `audit_trail`.
- Cadangan basis data mingguan dienkripsi sebelum disimpan.

## Pemeriksaan otomatis

| Pemeriksaan | Lokasi |
|---|---|
| Hak akses endpoint dan halaman | `uji/keamanan-api.*`, `uji/keamanan-halaman.*` |
| Verifikasi dua langkah | `uji/dua-faktor.*` |
| Kebijakan Row Level Security | `scripts/uji-rls/jalankan.sh` |
| Akses anonim ke basis data | `node scripts/cek-anon.mjs` |

## Batasan yang diketahui

- `style-src` masih mengizinkan gaya inline karena dipakai komponen React.
- Panjang minimum kata sandi saat pendaftaran adalah 6 karakter, sedangkan saat penggantian
  8 karakter.
- Beberapa pustaka ekspor dokumen memiliki dependensi turunan dengan peringatan keamanan dari
  npm. Statusnya dapat dilihat dengan `npm audit --omit=dev`.
- Belum ada uji penetrasi oleh pihak independen. Uji tersebut disarankan sebelum platform
  dipakai untuk layanan pemerintah atau perbankan.
