
export interface Merek {
  namaPlatform: string;
  namaPlatformSingkat: string;
  namaPortal: string;
  namaPerusahaan: string;
  kredit: string;
  kontakDukungan: string;
  logoUrl: string;
  warnaUtama: string;
  warnaUtama2: string;
  warnaAksen: string;
  warnaTema: string;
  sidebarCiut: string;
  gambarLatarDasbor: string;
  latarDasbor: string;

  gayaBawaan: string;
  warnaKartuGlass: string;
  warnaMatte: string;
  warnaBingkaiMatte: string;
  latarMatte: string;
  gambarLatarMatte: string;

  gambarLatar: string;
  /** Warna dasar (navy) tirai foto & latar halaman login. */
  warnaLogin: string;
  /** Warna aksen login: judul baris kedua, langkah alur, tombol, tautan. */
  warnaLogin2: string;
  /** Kepekatan tirai warna di atas foto panel kiri (0–1). */
  tembusLogin: string;
  /** Label kecil di atas judul besar. */
  judulLogin: string;
  judulBesarLogin: string;
  judulBesarLogin2: string;
  subjudulLogin: string;
  judulAlurLogin: string;
  /** Satu langkah per baris. */
  alurLogin: string;
  /** Satu modul per baris: "ikon | Judul | Keterangan". */
  modulLogin: string;
  labelModulLainLogin: string;
  /** Dipisah koma. */
  modulLainLogin: string;
  kepalaKartuLogin: string;
  judulKartuLogin: string;
  subjudulKartuLogin: string;
  tombolLogin: string;
  /** Empat salam sesuai waktu, dipisah "|": pagi | siang | sore | malam. */
  salamWaktuLogin: string;
  /** {nama} diganti nama depan pengguna. */
  sapaanLogin: string;
  subSapaanLogin: string;
}

export const MEREK_BAWAAN: Merek = {
  namaPlatform: 'Work Management Platform',
  namaPlatformSingkat: 'WM Platform',
  namaPortal: 'PTS Portal',
  namaPerusahaan: 'IndoVisual Professional Tools',
  kredit: 'Created by DWP',
  kontakDukungan: '',
  logoUrl: '/logo-mark.png',
  warnaUtama: '#e11d48',
  warnaUtama2: '#be123c',
  warnaAksen: '#c8861d',
  warnaTema: '#2563eb',
  sidebarCiut: 'ya',
  gambarLatarDasbor: '/IVP_Background.png',
  latarDasbor: 'netral',

  gayaBawaan: 'glass',
  warnaKartuGlass: '#dc2626',
  warnaMatte: '#2563eb',
  warnaBingkaiMatte: '#0b1f4a',
  latarMatte: 'gradasi',
  gambarLatarMatte: '',

  gambarLatar: '/IVP_Background.png',
  warnaLogin: '#0b1f4a',
  warnaLogin2: '#2563eb',
  tembusLogin: '0.82',
  judulLogin: 'Portal Manajemen Kerja Tim PTS',
  judulBesarLogin: 'Dari request sampai beres,',
  judulBesarLogin2: 'semua lewat sini.',
  subjudulLogin: 'Catat request, atur jadwal, kerjakan bareng tim, lalu laporkan — semuanya tanpa pindah-pindah aplikasi.',
  judulAlurLogin: 'Alur kerja di portal',
  alurLogin: 'Request masuk\nDijadwalkan\nDikerjakan tim\nLaporan & BAST',
  modulLogin: [
    '🗓️ | Request Schedule | Atur jadwal kunjungan & pekerjaan tim',
    '🎫 | Ticket Troubleshooting | Lapor kendala, pantau sampai tuntas',
    '🏗️ | Design Project | Permintaan desain project dari Sales',
    '🧮 | AV Solution Tools | LED configurator, kalkulator AV & single line diagram',
  ].join('\n'),
  labelModulLainLogin: 'Juga di portal:',
  modulLainLogin: 'Daily Report, Project Progress, Learning Center, KPI Team',
  kepalaKartuLogin: 'Akses khusus tim PTS & mitra internal',
  judulKartuLogin: 'Selamat Datang',
  subjudulKartuLogin: 'Masuk ke akun Anda untuk melanjutkan',
  tombolLogin: 'Masuk ke Portal',
  salamWaktuLogin: 'Selamat pagi | Selamat siang | Selamat sore | Selamat malam',
  sapaanLogin: 'Selamat datang kembali, {nama}',
  subSapaanLogin: 'Menyiapkan dashboard Anda…',
};

export const FIELD_LOGIN = [
  'gambarLatar', 'warnaLogin', 'warnaLogin2', 'tembusLogin',
  'judulLogin', 'judulBesarLogin', 'judulBesarLogin2', 'subjudulLogin', 'judulAlurLogin', 'alurLogin',
  'modulLogin', 'labelModulLainLogin', 'modulLainLogin', 'kepalaKartuLogin', 'judulKartuLogin',
  'subjudulKartuLogin', 'tombolLogin', 'salamWaktuLogin', 'sapaanLogin', 'subSapaanLogin',
] as const satisfies readonly (keyof Merek)[];

export const KUNCI_MEREK = 'merek';
export const KUNCI_DIVISI = 'sales_divisions';
