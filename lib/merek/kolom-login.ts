import { kolom, type KolomLogin } from './kolom';
import { TEKS_LOGIN } from './kolom-login-teks';
import { KELOMPOK_LOGIN_STUDIO, LABEL_LOGIN_STUDIO, LOGIN_STUDIO } from './studio';
import { STUDIO } from './tema-edisi';

const persen = { min: 0, maks: 1, langkah: 0.02 } as const;

const logo = [
  kolom('geser', 'ukuranLogoLogin', 'Ukuran logo', '80', { min: 48, maks: 140, langkah: 2, satuan: 'px', catatan: 'Di HP dan laptop kecil otomatis menyesuaikan.' }),
  kolom('geser', 'ukuranNamaLogin', 'Ukuran nama platform', '38', { min: 22, maks: 56, langkah: 1, satuan: 'px' }),
  kolom('warna', 'warnaKotakLogoLogin', 'Warna kotak logo', '#ffffff'),
  kolom('teks', 'barisPortalLogin', 'Baris di bawah nama platform', '{portal}, {perusahaan}', { catatan: '{portal} dan {perusahaan} diisi dari bagian Dashboard di atas.' }),
  kolom('pilihan', 'hurufLogin', 'Jenis huruf', 'jakarta', { pilihan: [['jakarta', 'Plus Jakarta Sans'], ['sistem', 'Huruf bawaan perangkat']] }),
] as const;

const latar = [
  kolom('gambar', 'gambarGedungLogin', 'Gambar gedung', '/login/gedung.webp', { catatan: 'PNG / WebP gedung tanpa langit (latar transparan) paling menyatu. Foto biasa juga bisa: pilih "Foto penuh". Maks 8MB.' }),
  kolom('pilihan', 'tataGedungLogin', 'Tata letak gambar', 'potongan', { pilihan: [['potongan', 'Gedung di kiri'], ['penuh', 'Foto penuh']] }),
  kolom('pilihan', 'gayaGedungLogin', 'Warna gambar', 'menyatu', { pilihan: [['menyatu', 'Menyatu dengan warna latar'], ['asli', 'Warna asli foto']] }),
  kolom('geser', 'pekatGedungLogin', 'Kejelasan gambar', '0.62', persen),
  kolom('warna', 'warnaLatar1Login', 'Warna latar 1 (kiri)', '#21509f'),
  kolom('warna', 'warnaLatar2Login', 'Warna latar 2', '#3368c4'),
  kolom('warna', 'warnaLatar3Login', 'Warna latar 3 (tengah)', '#6f9fe9'),
  kolom('warna', 'warnaLatar4Login', 'Warna latar 4', '#b7d1f8'),
  kolom('warna', 'warnaLatar5Login', 'Warna latar 5 (kanan)', '#dbe8fd'),
  kolom('warna', 'warnaTiraiLogin', 'Warna lapisan di atas gambar', '#183e8a'),
  kolom('geser', 'pekatTiraiLogin', 'Kepekatan lapisan', '0.66', { ...persen, catatan: 'Makin besar, tulisan di kiri makin mudah dibaca.' }),
] as const;

const kiri = [
  kolom('teks', 'judulBesarLogin', 'Judul besar, baris 1', 'Dari request sampai beres,'),
  kolom('teks', 'judulBesarLogin2', 'Judul besar, baris 2', 'semua lewat sini.'),
  kolom('area', 'subjudulLogin', 'Kalimat di bawah judul', 'Catat request, atur jadwal, kerjakan bareng tim, lalu laporkan. Semuanya tanpa pindah-pindah aplikasi.', { baris: 3 }),
  kolom('geser', 'ukuranJudulLogin', 'Ukuran judul besar', '58', { min: 32, maks: 84, langkah: 1, satuan: 'px' }),
  kolom('area', 'alurLogin', 'Langkah alur kerja', 'Request masuk\nDijadwalkan\nDikerjakan tim\nLaporan & BAST', { baris: 4, catatan: 'Satu langkah per baris.' }),
  kolom('area', 'modulLogin', 'Daftar modul', [
    '🗓️ | Request Schedule | Atur jadwal kunjungan & pekerjaan tim',
    '🎫 | Ticket Troubleshooting | Lapor kendala, pantau sampai tuntas',
    '🏢 | Design Project | Permintaan desain project dari Sales',
    '🖥️ | AV Solution Tools | LED configurator, kalkulator AV & single line diagram',
  ].join('\n'), { baris: 4, catatan: 'Satu modul per baris: ikon | Judul | Keterangan. Ikon berupa emoji dan boleh dikosongkan.' }),
  kolom('teks', 'labelModulLainLogin', 'Label modul lain', 'Juga di portal:'),
  kolom('teks', 'modulLainLogin', 'Modul lain (pisahkan dengan koma)', 'Daily Report, Project Progress, Learning Center, KPI Team'),
] as const;

const warnaKiri = [
  kolom('warna', 'warnaTeksLogin', 'Teks utama', '#ffffff'),
  kolom('warna', 'warnaTeks2Login', 'Teks keterangan', '#dde8fc'),
  kolom('warna', 'warnaIkonLogin', 'Ikon & garis alur', '#a9ccff'),
  kolom('warna', 'warnaBulatLogin', 'Bulatan alur', '#3c69bf'),
  kolom('warna', 'warnaAngkaLogin', 'Angka di bulatan', '#ffffff'),
  kolom('warna', 'warnaBulatAktifLogin', 'Bulatan saat menyala', '#ffffff'),
  kolom('warna', 'warnaAngkaAktifLogin', 'Angka saat menyala', '#1d4796'),
] as const;

const warnaKartu = [
  kolom('warna', 'warnaKartuLogin', 'Latar kartu', '#ffffff'),
  kolom('warna', 'warnaJudulKartuLogin', 'Judul & teks isian', '#17305f'),
  kolom('warna', 'warnaTeksKartuLogin', 'Teks keterangan kartu', '#52658c'),
  kolom('warna', 'warnaTombolLogin', 'Latar tombol', '#2f6fed'),
  kolom('warna', 'warnaTeksTombolLogin', 'Teks tombol', '#ffffff'),
  kolom('warna', 'warnaTautanLogin', 'Tautan', '#2459c9'),
  kolom('warna', 'warnaTabLogin', 'Latar tab Masuk / Daftar', '#edf3fd'),
  kolom('warna', 'warnaIsianLogin', 'Latar kolom isian', '#f7faff'),
  kolom('warna', 'warnaGarisIsianLogin', 'Garis kolom isian', '#d6e1f5'),
  kolom('warna', 'warnaKakiLogin', 'Teks hak cipta', '#5b6b8c'),
  kolom('geser', 'pekatKakiLogin', 'Lapisan putih di belakang hak cipta', '0.72', { ...persen, catatan: 'Membuat hak cipta tetap terbaca di atas foto. 0 = tanpa lapisan.' }),
] as const;

const animasi = [
  kolom('pilihan', 'animasiMasukLogin', 'Animasi sesudah berhasil masuk', 'huruf', { pilihan: [['huruf', 'Huruf jadi jendela'], ['sapaan', 'Sapaan saja'], ['mati', 'Tanpa animasi']] }),
  kolom('geser', 'durasiAnimasiLogin', 'Lama animasi', '3.6', { min: 2, maks: 7, langkah: 0.1, satuan: 'detik' }),
  kolom('teks', 'teksHurufLogin', 'Teks huruf besar', 'PTS', { catatan: 'Paling bagus 2 sampai 5 huruf.' }),
  kolom('gambar', 'gambarHurufLogin', 'Gambar di dalam huruf', '/login/gedung-biru.webp', { catatan: 'Foto yang terlihat di dalam huruf. Maks 8MB.' }),
  kolom('geser', 'posisiHurufLogin', 'Posisi gambar di dalam huruf', '34', { min: 0, maks: 100, langkah: 1, satuan: '%', catatan: '0 = bagian atas foto, 100 = bagian bawah foto.' }),
  kolom('warna', 'warnaHurufLogin', 'Warna huruf di balik gambar', '#2563eb'),
  kolom('warna', 'latarHuruf1Login', 'Latar huruf, atas', '#f4f8ff'),
  kolom('warna', 'latarHuruf2Login', 'Latar huruf, bawah', '#dfeafe'),
  kolom('teks', 'sapaanLogin', 'Sapaan', 'Selamat datang, {nama}', { catatan: '{nama} = nama depan pengguna, {salam} = salam sesuai jam.' }),
  kolom('teks', 'subSapaanLogin', 'Kalimat di bawah sapaan', 'Menyiapkan dashboard Anda…'),
  kolom('teks', 'salamWaktuLogin', 'Isi {salam} (pagi | siang | sore | malam)', 'Selamat pagi | Selamat siang | Selamat sore | Selamat malam'),
  kolom('warna', 'latarSapaan1Login', 'Latar sapaan, atas', '#2450a6'),
  kolom('warna', 'latarSapaan2Login', 'Latar sapaan, bawah', '#12306f'),
  kolom('warna', 'warnaSapaanLogin', 'Teks sapaan', '#ffffff'),
  kolom('warna', 'warnaSubSapaanLogin', 'Teks di bawah sapaan', '#dbe7fd'),
] as const;

const KELOMPOK_UTAMA = [
  { id: 'logo', judul: 'Logo & nama', catatan: 'Berkas logo dan nama platform diambil dari bagian Dashboard di atas.', kolom: logo },
  { id: 'latar', judul: 'Latar & gambar gedung', catatan: 'Gambar gedung dan gradasi seluruh halaman.', kolom: latar },
  { id: 'kiri', judul: 'Teks sebelah kiri', catatan: 'Judul, alur kerja, dan daftar modul.', kolom: kiri },
  { id: 'warna-kiri', judul: 'Warna teks sebelah kiri', catatan: 'Teks, ikon, dan bulatan alur kerja.', kolom: warnaKiri },
  { id: 'warna-kartu', judul: 'Warna kartu login', catatan: 'Kartu, tombol, tautan, dan kolom isian.', kolom: warnaKartu },
  { id: 'animasi', judul: 'Animasi masuk ke dashboard', catatan: 'Huruf besar, gambar di dalamnya, sapaan, warna, dan lamanya.', kolom: animasi },
  ...TEKS_LOGIN,
] as const;

const PILIHAN_HURUF_STUDIO = [['geist', 'Geist'], ['jakarta', 'Plus Jakarta Sans'], ['sistem', 'Huruf bawaan perangkat']] as const;

function keStudio(kelompok: typeof KELOMPOK_UTAMA): typeof KELOMPOK_UTAMA {
  return kelompok.map(g => ({
    ...g, ...KELOMPOK_LOGIN_STUDIO[g.id],
    kolom: g.kolom.map(k => ({
      ...k,
      bawaan: LOGIN_STUDIO[k.kunci] ?? k.bawaan,
      label: LABEL_LOGIN_STUDIO[k.kunci] ?? k.label,
      ...(k.kunci === 'hurufLogin' ? { pilihan: PILIHAN_HURUF_STUDIO } : {}),
    })),
  })) as unknown as typeof KELOMPOK_UTAMA;
}

export const KELOMPOK_LOGIN = STUDIO ? keStudio(KELOMPOK_UTAMA) : KELOMPOK_UTAMA;

export type KunciLogin = (typeof KELOMPOK_UTAMA)[number]['kolom'][number]['kunci'];
export type MerekLogin = Record<KunciLogin, string>;

export const KOLOM_LOGIN = KELOMPOK_LOGIN.flatMap(k => [...k.kolom] as KolomLogin<KunciLogin>[]);
export const LOGIN_BAWAAN = Object.fromEntries(KOLOM_LOGIN.map(k => [k.kunci, k.bawaan])) as MerekLogin;
