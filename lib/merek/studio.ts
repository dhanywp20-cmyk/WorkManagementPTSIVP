export const ZAMRUD = '#06855f';

export const MEREK_STUDIO = {
  warnaUtama: ZAMRUD,
  warnaUtama2: '#05694c',
  warnaAksen: '#0f766e',
  warnaTema: ZAMRUD,
  sidebarCiut: 'tidak',
  gayaBawaan: 'matte',
  warnaKartuGlass: ZAMRUD,
  warnaMatte: ZAMRUD,
  warnaBingkaiMatte: '#0b2b22',
} as const;

export const LOGIN_STUDIO: Record<string, string> = {
  ukuranLogoLogin: '40',
  ukuranNamaLogin: '19',
  warnaKotakLogoLogin: '#eaf6f0',
  barisPortalLogin: '{perusahaan}',
  hurufLogin: 'geist',

  gambarGedungLogin: '-',
  tataGedungLogin: 'penuh',
  pekatGedungLogin: '0.4',
  warnaLatar1Login: '#04251d',
  warnaLatar2Login: '#0a4636',
  warnaLatar3Login: '#13a67b',
  warnaLatar4Login: '#7fe0bd',
  warnaLatar5Login: '#f5f7f5',
  warnaTiraiLogin: '#03201a',
  pekatTiraiLogin: '0.45',

  judulBesarLogin: 'Semua pekerjaan tim,',
  judulBesarLogin2: 'dalam satu ruang kerja.',
  subjudulLogin: 'Request, jadwal, tiket, dan laporan tersusun dalam satu alur. Tim tahu apa yang dikerjakan, atasan melihat progresnya.',
  ukuranJudulLogin: '46',
  alurLogin: 'Request\nJadwal\nPengerjaan\nLaporan',
  labelModulLainLogin: 'Juga tersedia:',

  warnaTeksLogin: '#ffffff',
  warnaTeks2Login: '#c9e7db',
  warnaIkonLogin: '#86e3c0',
  warnaBulatLogin: '#0f5a46',
  warnaAngkaLogin: '#d2f2e5',
  warnaBulatAktifLogin: '#86e3c0',
  warnaAngkaAktifLogin: '#04251d',

  warnaKartuLogin: '#ffffff',
  warnaJudulKartuLogin: '#0e1d18',
  warnaTeksKartuLogin: '#5a6964',
  warnaTombolLogin: ZAMRUD,
  warnaTeksTombolLogin: '#ffffff',
  warnaTautanLogin: ZAMRUD,
  warnaTabLogin: '#e3e9e5',
  warnaIsianLogin: '#ffffff',
  warnaGarisIsianLogin: '#d5ddd8',
  warnaKakiLogin: '#6f7d78',
  pekatKakiLogin: '0',

  animasiMasukLogin: 'sapaan',
  durasiAnimasiLogin: '2.6',
  warnaHurufLogin: ZAMRUD,
  latarHuruf1Login: '#f3faf6',
  latarHuruf2Login: '#dcf1e7',
  latarSapaan1Login: '#0a4636',
  latarSapaan2Login: '#04251d',
  warnaSapaanLogin: '#ffffff',
  warnaSubSapaanLogin: '#bfe5d5',

  judulKartuLogin: 'Masuk ke ruang kerja',
  subjudulKartuLogin: 'Gunakan akun yang diberikan admin.',
  tombolLogin: 'Masuk',
  judulDaftarLogin: 'Daftar akun',
};

export const LABEL_LOGIN_STUDIO: Record<string, string> = {
  gambarGedungLogin: 'Gambar panel (opsional)',
  tataGedungLogin: 'Tata letak gambar panel',
  warnaLatar1Login: 'Warna panel, dasar',
  warnaLatar2Login: 'Warna panel, tengah',
  warnaLatar3Login: 'Cahaya panel 1',
  warnaLatar4Login: 'Cahaya panel 2',
  warnaLatar5Login: 'Latar halaman formulir',
  warnaTiraiLogin: 'Warna lapisan di atas gambar panel',
  alurLogin: 'Langkah alur kerja (panel kanan)',
};

export const KELOMPOK_LOGIN_STUDIO: Record<string, { judul: string; catatan: string }> = {
  latar: { judul: 'Panel kanan & latar', catatan: 'Gradasi panel kanan, gambar opsional, dan latar halaman formulir.' },
  kiri: { judul: 'Teks panel kanan', catatan: 'Judul, alur kerja, dan daftar modul di panel kanan.' },
  'warna-kiri': { judul: 'Warna teks panel kanan', catatan: 'Teks, ikon, dan langkah alur kerja di panel kanan.' },
  'warna-kartu': { judul: 'Warna formulir login', catatan: 'Formulir, tombol, tautan, dan kolom isian.' },
};
