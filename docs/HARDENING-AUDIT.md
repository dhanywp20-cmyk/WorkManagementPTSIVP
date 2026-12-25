# HARDENING AUDIT — catatan kerja

Log berjalan untuk audit yang diminta lewat `PLATFORM_HARDENING___WORK_MANAGEMENT.md`
(diunggah 30 Agu 2026). Diperbarui tiap sesi kerja berikutnya menyambung dari
titik terakhir di sini — **baca bagian "Lanjutkan dari sini" dulu** sebelum
memulai putaran baru, supaya tidak mengulang pemeriksaan yang sudah selesai.

Prinsip kerja: audit read-only dulu, baru perbaikan sekecil mungkin per
temuan, tiap perbaikan diuji nyata (bukan hanya baca kode), commit satu per
satu. Tidak menyentuh Learning Center kecuali bug/security nyata. Tidak
membuat migration tanpa alasan konkret. Prioritas: correctness > security >
consistency > performance > visual.

---

## Ringkasan (sebelum log ini dimulai)

Sesi-sesi sebelumnya (lihat riwayat commit) SUDAH menutup sebagian besar P0/P1
klasik: 40+ tabel dikunci RLS dan diverifikasi anon=0 baca, service_role
dipastikan hanya server-side, banyak "identity by name" diganti resolve-by-ID
(`resolveUserId`, `samakanNamaProyek`), unique constraint
`incentive_tranches(project_id, tranche_number)` sudah terpasang
(`sql/incentive-skema-versi.sql`, sudah dijalankan user). Jangan re-audit area
ini dari nol - cek dulu `git log` dan `sql/` sebelum mengira sesuatu belum
ditangani.

Sesi malam ini (sebelum loop otomatis dimulai) juga menutup 3 bug P2 nyata di
modul Incentive PTS - lihat commit terkait "Kolom Support kosong",
"Excel Summary: kolom Nominal/PIC/Support tertimpa", "BAST bisa dibetulkan".

---

## P0/P1 — diperiksa malam ini, BERSIH (dengan bukti)

- **Service-role tidak pernah bocor ke client bundle.** Digrep seluruh
  `getAdminClient|SUPABASE_SERVICE_ROLE|SERVICES_ANON_KEY` lintas `app/`,
  `lib/`, `components/`; setiap pemakai adalah route handler server atau
  modul `-server.ts` yang doc-comment-nya eksplisit melarang impor dari
  komponen client. Tidak ada `'use client'` sungguhan yang mengimpornya.
- **`/api/integrasi/rahasia`** (satu-satunya pintu ke token integrasi):
  GET/POST/DELETE semua lewat `pastikanAdmin()` lebih dulu; nilai rahasia
  TIDAK PERNAH dikirim balik ke browser, hanya penanda 4-huruf terakhir.
- **`/api/project-progress/share/[token]`** (endpoint publik tanpa auth,
  disengaja): token divalidasi regex sebelum ke query, kolom yang
  dikembalikan eksplisit (bukan `*`), `share_token`/`created_by` sengaja
  dikosongkan di response, `share_enabled=false` → 404. Desainnya rapi.
  **Satu open question** - lihat bagian di bawah.
- **`incentive_tranches(project_id, tranche_number)`** sudah punya
  `UNIQUE INDEX` (bukan cuma penjagaan di layar) - dicek langsung di
  `sql/incentive-skema-versi.sql` baris ~52-55, dan task terkait sudah
  ditandai selesai/dijalankan user.
- **P2 (business logic duplikat) di modul Incentive**: digrep pola
  `percentage * pool`/`percentage/100` di luar `calc.ts`/`incentive-scheme.ts`/
  `exportPengajuan.ts`. Dua titik ketemu di `app/incentive-pts/page.tsx`
  (baris ~1584, ~1710) - keduanya preview tampilan "pool × persen tahap"
  murni (bukan pembagian per-peran), dan salah satunya sudah memakai
  `petaPorsiBerlaku()` (fungsi kanonik) untuk porsi installer. Bukan bug.

## Open question — BUKAN diputuskan sendiri, perlu konfirmasi Dhany

**`/api/project-progress/share/[token]` mengirim `audit_trail` (termasuk
`user_name` staf internal) ke halaman publik tanpa login.** Ini mungkin
memang disengaja (klien eksternal ingin tahu progres & siapa yang menangani),
atau mungkin kebocoran nama staf internal yang tidak dimaksudkan untuk dilihat
klien. Tidak diubah sendiri malam ini karena ini murni soal maksud bisnis,
bukan soal benar/salah teknis - salah tebak di sini bisa menghapus fitur
transparansi yang memang diinginkan, atau membiarkan kebocoran privasi kalau
memang tidak diinginkan. **Tanyakan ke Dhany**: apakah nama staf di kolom
"Riwayat" pada halaman share publik memang boleh dilihat klien?

## P6 — dicatat, SENGAJA belum disentuh

`app/reminder-schedule/page.tsx:491` — `reminders.select('*').limit(500)`,
tabel terluas & tersibuk di platform, dimuat di awal load halaman. Ini
kandidat nyata untuk pengurangan egress (P6), tapi file ini >4000 baris dan
query itu dikonsumsi banyak fitur sekaligus (pencarian, filter kategori,
pengelompokan batch, dll) - memangkas kolom tanpa memetakan SETIAP
pemakainya berisiko menghapus data yang diam-diam dipakai satu fitur kecil,
melanggar "jangan menghapus fitur". P6 prioritasnya di bawah P0-P3 menurut
brief, jadi sengaja tidak diburu-buru malam ini. Kalau mau digarap, harus
lewat pemetaan kolom-ke-pemakai yang teliti dulu, bukan tebakan.

---

## P1 — cakupan skrip RLS diperiksa (bukan status LIVE di produksi)

Ditelusuri `ALTER TABLE ... ENABLE ROW LEVEL SECURITY` di seluruh `sql/`
(bukan cuma pemanggilan `nyalakan_rls()` - beberapa berkas RLS memakai
`ALTER TABLE` langsung dengan spasi rata kolom, jadi grep pertama sempat
melewatkannya, lalu diperbaiki dengan pola lebih longgar). 42 tabel punya
skrip yang menyalakan RLS, termasuk keempat tabel `progress_*`
(`sql/rls-project-progress.sql` baris 93-96) - jadi item #1 di daftar
lanjutan versi sebelumnya (di bawah ini, dicoret) sudah terjawab dari sisi
BERKASNYA ADA.

**Yang BELUM bisa diverifikasi dari sini**: apakah skrip-skrip itu SUDAH
benar-benar dijalankan di Supabase produksi, atau baru tertulis. Sesi ini
tidak punya akses langsung ke basis data (konektor Supabase terhubung tapi
tidak diaktifkan untuk chat ini). `sql/rls-project-progress.sql` sendiri
punya peringatan besar di kepala berkasnya bahwa menjalankannya SEBELUM
syarat token JWT terpenuhi akan mengunci modul itu dari semua orang - jadi
ini BUKAN sesuatu yang aman ditebak status "sudah jalan atau belum" dari
membaca kode saja. **Kalau mau dipastikan**: jalankan
`sql/periksa-menyeluruh.sql` di Supabase SQL Editor (murni baca, sudah ada
di repo) dan lihat bagian C (RLS) - itu menjawab tabel mana yang RLS-nya
betul-betul menyala di database yang sesungguhnya.

## Supabase Advisor "SECURITY DEFINER bisa dijalankan anon" - JANGAN dicabut (17 Okt 2026)

Advisor 0028/0029 menandai 11 fungsi `public` (akses_insentif, boleh_atur_kpi, checklist_boleh_lihat_*,
checklist_saya_anggota, pernah_dapat_bagian_insentif, piket_*, pimpinan_lihat_semua, rekap_lc_tahunan,
tutup_jadwal_ticket). **Mencabut EXECUTE dari `anon` akan merusak aplikasi**, karena:
- Pengguna yang SUDAH login pun menjalankan query sebagai peran Postgres `anon` - JWT aplikasi sengaja
  berklaim `role: 'anon'` (`lib/auth/db-token.ts`); identitasnya ada di klaim `sub`/`user_role`.
- Sembilan dari fungsi itu dipanggil di dalam RLS policy untuk anon/public.
Pengamannya ada di dalam fungsi: masing-masing memeriksa `jwt_claim('sub')` / hak pengguna (mis.
`tutup_jadwal_ticket` & `rekap_lc_tahunan` -> 'Harus login' + cek hak). Peringatan ini diterima.

## Verifikasi 2026-11-06

- **RLS live:** 93 dari 93 tabel `public` di produksi RLS-nya menyala (`pg_tables.rowsecurity`), tidak ada yang mati.
- **P6 `reminders.select('*')`:** diukur — seluruh tabel 306 baris / 142 kB (rata-rata 475 byte/baris), kolom terlebar
  hanya `completion_photo_url` (~150 byte). Penghematan dari memangkas kolom kecil dibanding risiko mematahkan pemakai
  kolom; ditutup tanpa perubahan.
- **Open question share publik:** tidak berlaku lagi — `/api/project-progress/share/[token]` sudah ditulis ulang dan tidak
  mengirim `audit_trail`; yang dikirim hanya data proyek, checklist, dan nama anggota checklist (`checklist_anggota`).

## Putaran 2026-11-29 (brief "Platform Stabilization & Hardening")

Cakupan: 321 commit sejak verifikasi 6 Nov — fokus kode yang BELUM pernah diaudit
(Issue Log, AV Solution Tools/SLD/Screen Connection, lisensi, kelas eksternal) + cek ulang produksi (baca-saja).

**P0 — bersih (dengan bukti)**
- RLS produksi: 106 dari 106 tabel `public` menyala.
- Pindai rahasia di berkas terlacak: hanya JWT palsu di `uji/master.ts` (fixture uji pemindai) dan API key
  Firebase di `android/app/google-services.json` (memang publik, dibatasi per aplikasi). Tidak ada kunci baru.
- Semua 90 route API: tiap route punya penjaga sesi/role/token, kecuali yang memang publik (login, register,
  forgot-password, health, lisensi/status, vapid key, monitor bertoken, kelas/[token], share/[token]).
- Route baru: `isu/*` (hak lihat/edit/kelola/admin dipisah, kolom publik eksplisit, `catatan_internal` &
  `customer_phone`/`created_by` dikosongkan di share), `tools-team/*` (pemilik-atau-Full-Access, pimpinan baca-saja,
  CAS versi), `form-require-project/[id]/sld|screen-connection` (izin per ruangan). SVG Screen Connection
  ditampilkan lewat `<img src=data:>` (skrip tidak jalan); SVG SLD dibangun dari data terstruktur yang di-escape.
- Advisor 0028/0029 kini 18 fungsi (11 lama + 7 baru: akun_event_saya, bawahan_*_saya, boleh_menu,
  kpi_lc_periode, pindah_pic_sales_tertaut). Ketujuhnya memeriksa `jwt_claim('sub')`/hak di dalam fungsi;
  `pindah_pic_sales_tertaut` adalah fungsi trigger (tidak bisa dipanggil via RPC). Diterima, alasan sama seperti di atas.
- Cron menolak semua panggilan bila `CRON_SECRET` kosong (fail-closed).

**P1 — duplikasi data di produksi: tidak ditemukan**
Dicek langsung: tiket/project_requests/activity_logs kembar <10 dtk = 0; reminders 270 pasangan tapi semuanya
batch sah (tanggal/assignee beda, kembar sejati = 0); incentive_splits, form_reviews, tech_notes kembar = 0;
project_messages 2 pasangan lama (Jun/Jul 2026, pesan status otomatis) — kosmetik, tidak disentuh.

**P2 — DIPERBAIKI (sukses palsu / galat ditelan)**
1. Snapshot KPI ("Mulai KPI") — insert gagal tetap menutup modal DAN menulis audit "Snapshot KPI ..." palsu.
   Bisa terjadi nyata: tombol tampil untuk Supervisor PTS (scope ≠ team) padahal RLS `kps_tulis_tambah` hanya
   admin/Full Access (produksi: 6 dari 6 Supervisor PTS tanpa Full Access; belum ada audit palsu tercatat —
   risiko laten). Kini galat tampil di modal, audit hanya ditulis bila tersimpan.
2. Pengaturan KPI (2 modal: KPI Team & Analytics) — upsert ditolak RLS tetap "Simpan & Tutup" dan disalin ke
   localStorage, lalu diam-diam kembali ke nilai DB saat dimuat ulang. Kini modal tetap terbuka + pesan galat;
   localStorage hanya ditulis bila DB menerima. Dua salinan fungsi simpan disatukan (`simpanPengaturanKpi`).
3. Mapping PIC Brand (2 titik simpan) — `notify('success')` walau upsert ditolak. Kini galat per merek dilaporkan.
4. Login — gagal menulis `user_sessions` tetap mengirim cookie; pengguna terlempar ke login tanpa penjelasan.
   Kini 503 dengan pesan jelas.
5. Kelas eksternal — peserta sama menekan Mulai dari dua tab: UNIQUE (peserta_id, percobaan) menolak baris
   kedua → 500 "Gagal memulai". Kini melanjutkan percobaan yang sudah dibuat.

6. `npm run lint` crash sejak `lib/tipografi/postcss-skala-teks.cjs` ditambahkan: blok aturan `react-hooks/*`
   berlaku untuk semua berkas, plugin-nya hanya untuk js/ts → `.cjs` memicu "could not find plugin".
   Blok aturan dibatasi ke ekstensi yang sama; `postcss.config.js` (CommonJS) dikecualikan seperti `next.config.js`.
   Lint kini 0 error.

Catatan uji: `npm test` 152/153 — yang gagal `uji/struktur-kode.mjs` (21 komentar penjelasan dari commit lain
sebelum putaran ini, mis. `components/sistem/Tema.tsx`); perubahan putaran ini tidak menambah pelanggaran.

**Keputusan bisnis — DIPUTUSKAN Dhany 2026-11-29 & diterapkan**
- Snapshot KPI → opsi (b). Migration `086_kpi_snapshot_supervisor_pts` (sudah diterapkan ke produksi):
  fungsi `boleh_snapshot_kpi(team_type)` = Admin/Full Access, ATAU Supervisor PTS (role team, jabatan
  Supervisor, `Team PTS%`) untuk `team_type` timnya sendiri. Dipakai kebijakan INSERT `kps_tulis_tambah`
  (`kpi_period_snapshots`) dan `ksm_insert` (`kpi_snapshot_members`, lewat snapshot induknya).
  Tetap admin: snapshot `all`, ubah/hapus snapshot, bobot global (`kpi_global_settings`). Pimpinan tetap
  baca-saja (restrictive `pimpinan_hanya_lihat_*` tidak diubah). Diuji di produksi dalam transaksi yang
  di-rollback: Supervisor PTS IVP → tim sendiri BOLEH (snapshot + anggota), tim MVI DITOLAK, `all` DITOLAK;
  0 baris uji tertinggal.
- Bobot ≠ 100% → setelan baru `wajibTotal100` di `kpi_global_settings.settings` (JSON, tanpa migration),
  bawaan aktif; setelan lama tanpa kolom ini dianggap aktif. Saat aktif, simpan ditolak di
  `simpanPengaturanKpi` (satu jalur untuk dua modal) & tombol Simpan nonaktif. Admin bisa mematikan lewat
  sakelar "Wajib total 100%" di modal; keterangan menyebut skor tertinggi = total bobot. Uji: `uji/kpi-bobot-100.ts`.
  Bobot produksi saat ini total 100% → tidak ada yang langsung terblokir.
- Tombol "Pengaturan KPI" kini hanya tampil untuk scope admin (Admin/Full Access; pimpinan sudah dikecualikan),
  sesuai RLS `kpi_global_settings`. Supervisor PTS tetap melihat "Mulai KPI" & "Export KPI Excel".
  (Modal kedua di `DashboardKPI` tidak punya pembuka sama sekali → tidak perlu diubah.)

**P0 lanjutan — race / duplikat (putaran 2, 2026-11-29)**
- 14 pasangan `upsert(onConflict)` di kode dicocokkan dengan UNIQUE index produksi: semua ada.
- Penjaga "sudah ada" di layar yang dicek: Daily Report per user/tanggal, mapping atasan divisi, tahapan
  insentif → semuanya juga dijaga UNIQUE di DB. Jadwal terbuka ganda per tiket: tanpa UNIQUE, tetapi data
  produksi 0 kasus → tidak dimigrasi.
- 2FA: TOTP (`lt langkah_terakhir`) & kode cadangan (`contains`) sudah klaim atomik.
- DIPERBAIKI: OTP reset password diklaim atomik (`used=false→true` bersyarat) sebelum password diganti;
  sebelumnya penandaan `used` terjadi sesudahnya tanpa cek galat → OTP bisa dipakai ulang bila penandaan gagal,
  dan dua request bersamaan sama-sama lolos. Bila simpan password gagal, klaim dilepas.
- Catatan (tidak diubah): dua kode cadangan 2FA berbeda yang dipakai bersamaan dapat memulihkan satu kode
  yang sudah terpakai (daftar sisa dihitung dari salinan lama). Butuh pemilik akun sendiri memegang dua kode
  → risiko sangat rendah.

**Uji struktur-kode — hijau lagi**: 33 komentar penjelasan dari commit lama dihapus (hanya baris komentar),
`modal-merek.tsx` 418 → 356 baris (pratinjau dipindah utuh ke `merek-pratinjau.tsx`). `npm test` 154/154.

**P3/P4 — dicatat, sengaja tidak dikerjakan**
- ~~53 dari 63 dialog dibuat manual tanpa Esc/focus-trap~~ — KOREKSI: `components/dialog/PenjagaDialog.tsx`
  (dipasang global di `app/layout.tsx`) sudah memberi Esc (klik tombol Tutup/✕/Batal), kunci Tab, dan
  pengembalian fokus ke SEMUA `role="dialog"`. Pindai statis 62 berkas: 13 tanpa tombol tutup yang dikenali,
  diperiksa satu per satu → 6 salah positif (tombol di komponen anak/bersama, string selektor, Esc sendiri),
  4 sengaja tak bisa ditutup (Sesi Habis, update Android wajib, layar memuat tiket, konfirmasi keluar quiz —
  Esc tidak mengeluarkan dari quiz = aman), 1 kecil dibiarkan (DialogFormSoal mode grup "Selesai").
  Tidak ada perubahan kode yang diperlukan.

**P1/P2 — penanganan galat (putaran 3, 2026-11-29)**
- DIPERBAIKI P1: `POST /api/incentive/nominal` — kunci "nominal terkunci setelah tahapan dibuat" HANYA
  ditegakkan di route ini (tabel service-role only, tanpa trigger), tetapi galat query `incentive_tranches`
  diabaikan → bila query gagal, nominal proyek bertahapan bisa tertimpa. Kini 503 (fail-closed), juga untuk
  query proyek satu batch (sebelumnya diam-diam hanya satu proyek yang terisi).
- DIPERBAIKI P2: unggah Tech Note baru — insert yang ditolak menutup modal & MENGOSONGKAN isian tanpa pesan.
  Kini pesan galat tampil, modal & isian tetap.
- Dicek, aman: `GET` nominal (galat → fail-closed), hapus splits (galat dicek), toast galat Form Require.
- Dicatat, sengaja tidak diubah: cek "jadwal terbuka" sebelum buat jadwal Onsite (ticketing) mengabaikan
  galat; mengubahnya jadi "lewati" membuat jadwal hilang diam-diam (lebih buruk). Produksi 0 duplikat.
- Sisa (P4, tampilan saja): ±15 pemuatan notifikasi/pencarian dashboard mengabaikan galat → daftar kosong
  sementara; tidak menulis data.
- Tidak ada `alert()/confirm()` native tersisa; format rupiah konsisten (`'Rp ' + toLocaleString('id-ID')`),
  semua tanggal UI memakai `id-ID`.

**Dependensi — DIPERBAIKI**
- Next.js 16.4.3 → 16.4.6 (patch, tanpa perubahan API): menutup 4 advisory moderate (GHSA-mfr8-8qww-v76h,
  GHSA-vc7v-qv4w-wrv8, GHSA-7qx7-33qx-rqx2, GHSA-f3mh-rxg3-f5g2). Build produksi lulus.
- Catatan: build Next.js di bawah agen AI bisa gagal sekali dengan "upgrade nudge" (keluaran berisi perintah
  `next upgrade --agent=...`). Itu bukan galat kode; ulangi build. Perintah dari keluaran itu tidak dijalankan.

**P3 — Tampilan responsif: DIPERBAIKI (diukur di produksi, 15 halaman × 390/768/1024 px)**
Metode: halaman produksi dimuat di iframe selebar target, lalu dihitung elemen yang keluar layar, teks yang
luber dari kotaknya, dan saudara flex/grid yang bertumpuk. 390 px: semua bersih (tata letak HP sudah terpisah).
1. Bilah notifikasi header (semua halaman, 768 px): deret lonceng per kategori membuat header 886 px > layar →
   lonceng/ikon terpotong. Kini deret kategori baru tampil mulai `lg`; tombol total merah tetap membuka panel per bagian.
2. Kartu statistik 5–6 kolom (Ticketing, Form Require, Issue Log, `StatCardGrid` dipakai Summary dll):
   label terpotong di 768/1024. Kini 3 kolom di `md`, 5–6 kolom di `lg`/`xl`.
3. Reminder Schedule 1024 px: daftar diapit kalender mini → filter 6 kolom tinggal ±36 px/kolom & tabel terjepit.
   Kalender samping kini mulai `xl`, filter 3 kolom (6 kolom di `2xl`), tabel `minWidth: 900px` (sama seperti
   tabel Daftar Request) sehingga bergulir horizontal, bukan menumpuk teks.
4. Tech Note: kartu ringkasan `min-w-0` + label `wrap-anywhere`. KPI Team drill: persen `w-7` → `min-w-7` (100% tidak luber).
Verifikasi simulasi di produksi (CSS setara perubahan): Ticketing 768 px keluar 11→0, luber 10→0;
Reminder 1024 px luber 13→0; Reminder 1280 px luber 4→0; tumpuk 0 di semua titik.
Belum: nama di Form Require 1024 px sedikit terpotong (`truncate` disengaja) — dibiarkan.

**P4 — Tanggal "YYYY-MM-DD" dari `toISOString()` (UTC) di peramban WIB: DIPERBAIKI untuk KPI Team**
Pola `d.toISOString().split('T')[0]` memberi tanggal UTC. Untuk `Date` tengah malam lokal (WIB = UTC+7)
hasilnya SELALU mundur sehari; untuk `new Date()` mundur sehari bila dipanggil 00.00–07.00 WIB.
- P1 nyata, diperbaiki: `kpi-team/_components/shared.ts` `fmt()` dipakai `getPeriodRange` → semua periode KPI
  Team bergeser sehari ("Bulan Ini" November = 31 Okt–29 Nov; label periode ikut salah; hari terakhir periode
  tidak dihitung, hari terakhir periode lalu ikut). Juga `monthStart()`/`getMonday()`/`todayStr()` &
  "seminggu lagi" di Dashboard KPI (`DashboardKPI-bantu.tsx`, `useMuatKPI.ts`).
  Helper baru `lib/umum/tanggal-lokal.ts` (`tanggalLokal`, getter lokal). Uji `uji/tanggal-lokal-wib.ts`
  (TZ Asia/Jakarta): kode lama 7/8 GAGAL, kode baru 8/8 lulus.
- Ringan (hanya salah bila dipakai 00.00–07.00 WIB) — DIPERBAIKI juga atas persetujuan pemilik: 22 berkas
  klien kini memakai `tanggalLokal()` — tanggal bawaan form (Reminder Schedule `due_date`/BAST, Unit Movement,
  LED, Form Require `min`), sorotan "hari ini" (Reminder `isDueToday`, MiniCalendar, StatsSection, Form
  Require, Unit Movement pinjaman terbuka), Analytics `today`, `hariIni` redistribusi insentif, nama berkas
  ekspor. Rute server/cron tidak diubah (sudah memakai `+7 jam`). Learning Center (`QuestionsPage`,
  `useBuatSoal`) sengaja tidak disentuh.
  Pola yang sudah benar: `+ 7 * 3600_000` lalu slice (server/cron), `lib/isu` `timeZone: 'Asia/Jakarta'`,
  `lib/checklist` `hariIni()`, dashboard `tanggalLokal`.
- `dashboard/_components/kpi-bagian.tsx` punya salinan `todayStr/monthStart/getMonday` yang sama tapi tidak
  diimpor di mana pun (kode mati) — dibiarkan.

## Lanjutkan dari sini

Belum diperiksa malam ini (urutan berikutnya yang disarankan):
1. ~~P1: RLS untuk tabel progress_*/ticket_support_assignment/dll~~ - berkas
   skripnya ada untuk semua, lihat bagian di atas. Status LIVE-nya di
   produksi tetap perlu diverifikasi lewat `periksa-menyeluruh.sql`
   (baca-saja) atau ditanyakan ke Dhany, bukan diasumsikan dari kode.
2. P0 lanjutan: cek tabel lain untuk pola sama seperti insentif dulu -
   apakah ada UNIQUE constraint yang seharusnya ada tapi cuma dijaga di
   layar. Sudah digrep komentar "Penjagaan di layar" / "cuma menahan satu
   peramban" di seluruh app/ - NIHIL selain kasus insentif yang sudah
   ditutup. ~~Kalau mau lebih dalam, cari pola serupa dengan kata kunci lain~~
   Selesai 2026-11-29: onConflict vs UNIQUE, penjaga "sudah ada", OTP/2FA - lihat putaran 2026-11-29.
3. P3 UI Consistency: audit duplikat Button/Modal/Table/Badge - belum
   dimulai sama sekali malam ini.
4. P4 Table standard: konsisten-kan currency/date format, empty/error
   state - sebagian 2026-11-29: rupiah & tampilan tanggal `id-ID` sudah konsisten; bug tanggal UTC di
   KPI Team + 22 berkas klien diperbaiki (lihat "P4 — Tanggal"). Empty/error state belum.

Jangan mulai P5+ sebelum P0-P4 di atas selesai diperiksa, sesuai urutan
prioritas di brief.
