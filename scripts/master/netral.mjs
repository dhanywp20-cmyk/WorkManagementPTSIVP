export const FOLDER_CONTOH = 'scripts/master/merek-contoh/';

export const BUANG_BERKAS = ['public/IVP_Background.png', 'public/IVP_Backgroundd.png', 'public/logo-workflow.png'];

export const GANTI_GAMBAR = {
  'public/logo-mark.png': 'logo-mark.png',
  'public/logo-mark-192.webp': 'logo-mark-192.webp',
  'public/favicon.ico': 'favicon.ico',
  'public/icons/apple-touch-icon.png': 'apple-touch-icon.png',
  'public/icons/badge-96.png': 'badge-96.png',
  'public/icons/icon-192.png': 'icon-192.png',
  'public/icons/icon-512.png': 'icon-512.png',
  'public/icons/icon-maskable-512.png': 'icon-maskable-512.png',
  'public/login/gedung.webp': 'gedung.webp',
  'public/login/gedung-biru.webp': 'gedung-biru.webp',
  'public/login/gedung-720.webp': 'gedung-720.webp',
  'public/sld/watermark.png': 'watermark.png',
};

export const TAMBAH_BERKAS = { 'public/latar-dasbor.webp': 'latar-dasbor.webp' };

export const GANTI_DATA = {
  'lib/data/panasonic-tdc.json': 'katalog-proyektor-kosong.json',
  'lib/data/epson-tdc.json': 'katalog-merek-kosong.json',
  'lib/data/vivitek-tdc.json': 'katalog-merek-kosong.json',
  'lib/data/badan-proyektor.json': 'badan-proyektor-kosong.json',
};

const AV = 'AV Solution Tools';

const DIVISI_PEMILIK = [
  "  'IVP', 'MVI', 'MLDS', 'HAVS', 'Enterprise', 'DEC', 'ICS', 'POJ', 'VOJ', 'LOCOS',",
  "  'VISIONMEDIA', 'UMP', 'BISOL', 'KIMS', 'IDC', 'IOCMEDAN', 'IOCPekanbaru',",
  "  'IOCBandung', 'IOCJATENG', 'IOCSEMARANG', 'POSSurabaya', 'IOCSurabaya',",
  "  'IOCBali', 'SGP', 'SGP 1', 'SGP 2', 'OSS',",
].join('\n');
const DIVISI_CONTOH = [
  "  'IVP', 'MVI', 'UMP', 'MLDS', 'OSS', 'Enterprise', 'Retail', 'Proyek',",
  "  'Cabang Barat', 'Cabang Timur', 'Cabang 1', 'Cabang 2',",
].join('\n');

export const GANTI_TEKS = {
  'lib/av/katalog-pabrikan.ts': [['export const KATALOG_PABRIKAN: boolean = true;', 'export const KATALOG_PABRIKAN: boolean = false;']],
  // Paket jual memakai template login & dashboard Studio (lib/merek/studio.ts, app/tema-studio.css, app/login-studio.css),
  // bukan tampilan platform utama.
  'lib/merek/tema-edisi.ts': [["export const TEMA_EDISI = 'utama' as 'utama' | 'studio';", "export const TEMA_EDISI = 'studio' as 'utama' | 'studio';"]],
  'lib/merek/bawaan.ts': [
    ["namaPortal: 'PTS Portal',", "namaPortal: 'Portal Tim',"],
    ["namaPerusahaan: 'IndoVisual Professional Tools',", "namaPerusahaan: 'Perusahaan Anda',"],
    ["kredit: 'Created by DWP',", "kredit: '',"],
    ["penyetujuDokumen: 'DWP',", "penyetujuDokumen: '',"],
    ["gambarLatarDasbor: '/IVP_Background.png',", "gambarLatarDasbor: '/latar-dasbor.webp',"],
  ],
  'lib/merek/kolom-login.ts': [["'Teks huruf besar', 'PTS',", "'Teks huruf besar', 'WM',"]],
  'lib/merek/kolom-login-teks.ts': [["'Akses khusus tim PTS & mitra internal'", "'Akses khusus tim & mitra internal'"]],
  'lib/integrasi/token.ts': [
    ["export const AWALAN = 'dwp_';", "export const AWALAN = 'wm_';"],
    ['const BENTUK = /^dwp_[A-Za-z0-9_-]{32}$/;', 'const BENTUK = /^wm_[A-Za-z0-9_-]{32}$/;'],
  ],
  'app/layout.tsx': [
    ["title: { default: 'Dashboard PTS IVP - IndoVisual', template: '%s · PTS IVP' },", "title: { default: 'Work Management Platform', template: '%s · Work Management' },"],
    ["description: 'Portal Terpadu Support IndoVisual',", "description: 'Platform manajemen kerja tim',"],
    ["    title: 'PTS Portal',", "    title: 'Work Management',"],
  ],
  'proxy.ts': [["'/IVP_Background',", "'/latar-dasbor',"]],
  'app/(portal)/dashboard/_components/langkah-tour.tsx': [["'Platform terpadu IndoVisual untuk tim PTS — kelola", "'Platform terpadu untuk tim Anda — kelola"]],
  'app/(portal)/form-require-project/_components/cetak-request.ts': [['<div>🏗️ IndoVisual Professional Tools — Request Design Project</div>', '<div>🏗️ Request Design Project</div>']],
  'app/(portal)/form-require-project/_components/paket-unduhan.ts': [['Request Design Project — IndoVisual Pratama · ', 'Request Design Project · ']],
  'app/(portal)/kpi-team/_components/ekspor-kpi.ts': [["['INDOVISUAL GROUP', ", "[merek().namaPerusahaan.toUpperCase(), "]],
  'app/(portal)/picket-showroom/page.tsx': [['subtitle="IndoVisual Presentama · Jadwal Piket Tim PTS"', 'subtitle="Jadwal Piket Tim"']],
  'app/(portal)/ticketing/_components/cetak-ticket.ts': [['<div>🎫 IndoVisual Professional Tools — Ticket Troubleshooting System</div>', '<div>🎫 Ticket Troubleshooting System</div>']],
  'app/(portal)/tools-team/_components/desain3d/inti/lensaPanasonic.ts': [
    ["'Panasonic PT-MZ882 + ET-ELU20 (ultra short throw)'", "'Proyektor contoh 8.000 lm + lensa ultra short throw'"],
    ["'Panasonic PT-MZ882 + ET-ELW22'", "'Proyektor contoh 8.000 lm + lensa wide'"],
    ["'Panasonic PT-MZ882 + ET-ELW20'", "'Proyektor contoh 8.000 lm + lensa wide-zoom'"],
    ["'Panasonic PT-MZ882 + lensa standar ET-ELS20'", "'Proyektor contoh 8.000 lm + lensa standar'"],
    ["'Panasonic PT-VMZ7ST + Supplied lens'", "'Proyektor contoh 7.000 lm short throw'"],
    ["fisik('PT-MZ882')", "fisik('')"],
    ["fisik('PT-VMZ7ST')", "fisik('')"],
  ],
  'app/(portal)/tools-team/_components/desain3d/inti/template.ts': [
    ['6 × Panasonic PT-MZ882 + ET-ELU20 (4 dinding, 2 lantai blending)', '6 proyektor 8.000 lm + lensa ultra short throw (4 dinding, 2 lantai blending)'],
    ['4 × PT-MZ882 + ET-ELW22 melayang', '4 proyektor 8.000 lm + lensa wide melayang'],
    ["model: 'PT-MZ882 + ET-ELW22'", "model: 'Proyektor 8.000 lm + lensa wide'"],
    ["model: 'PT-VMZ7ST'", "model: 'Proyektor 7.000 lm short throw'"],
    ['nama: `PT-MZ882 ${nama}`', 'nama: `Proyektor ${nama}`'],
    ['nama: `PT-MZ882 lantai ${nama}`', 'nama: `Proyektor lantai ${nama}`'],
  ],
  'app/(portal)/tools-team/_components/desain3d/panel/benda/AturProyektor.tsx': [
    ['Contoh PT-MZ882 lensa standar: TR', 'Contoh lensa standar: TR'],
    ['pilih model Panasonic / produk Pustaka, atau isi dari datasheet', 'pilih produk Pustaka, atau isi dari datasheet'],
  ],
  'app/(portal)/tools-team/_components/desain3d/panel/benda/BadanProyektor.tsx': [
    ['pilih model di tab Lensa (Panasonic / Epson terisi otomatis dari kalkulator) atau isi Ukuran produk dari specsheet.', 'isi Ukuran produk dari specsheet, atau simpan proyektornya di Pustaka.'],
  ],
  'app/(portal)/tools-team/_components/desain3d/bangun/tekstur.ts': [["tulis('PTS IndoVisual · pratinjau',", "tulis('Pratinjau',"]],
  'app/(portal)/tools-team/_components/led/daya/svg.ts': [[`IndoVisual Professional Tools — ${AV} · `, `${AV} · `]],
  'app/(portal)/tools-team/_components/sld/PengaturanWatermark.tsx': [['title="Kembali ke logo IndoVisual"', 'title="Kembali ke logo bawaan"']],
  'app/api/asisten/draf-daily-report/route.ts': [['teknisi/tim PTS IndoVisual dalam', 'teknisi/tim dalam']],
  'app/api/asisten/route.ts': [['Work Management Platform milik tim PTS IndoVisual.', 'Work Management Platform milik tim Anda.']],
  'lib/lembar-cetak.ts': [[`l.kaki ?? 'IndoVisual Professional Tools — ${AV}'`, `l.kaki ?? '${AV}'`]],
  'lib/lembar-svg.ts': [[`l.kaki ?? 'IndoVisual Professional Tools — ${AV}'`, `l.kaki ?? '${AV}'`]],
  'lib/notifikasi/web-push-server.ts': [["'mailto:admin@indovisual.local'", "'mailto:admin@example.com'"]],
  'lib/merek/inti.ts': [[DIVISI_PEMILIK, DIVISI_CONTOH]],
  'app/(portal)/ticketing/_components/shared.ts': [[DIVISI_PEMILIK, DIVISI_CONTOH]],
  'app/(portal)/dashboard/_components/pengguna/TabAtasan.tsx': [['misal Handono SGP 1 → Rainata SGP)', 'misal Budi Cabang 1 → Sari Cabang Barat)']],
  'app/(portal)/incentive-pts/_components/filter-proyek.ts': [["MVI: 'MVI', IVP: 'IVP', BOTH: 'Kedua Brand',", "MVI: 'Brand MVI', IVP: 'Brand IVP', BOTH: 'Kedua Brand',"]],
  'lib/daftar-pilihan-bawaan.ts': [["bawaan: ['Microvision', 'Philips',", "bawaan: ['Philips',"]],
  'lib/perbandingan/prompt.ts': [
    ['at PT Indovisual Group (Indonesia)', 'at an audio-visual solutions company in Indonesia'],
    ['purpose for PT Indovisual Group.', 'purpose for the sales team.'],
  ],
};

const TAMBAH_IMPOR = {
  'app/(portal)/kpi-team/_components/ekspor-kpi.ts': "import { merek } from '@/lib/merek/inti';\n",
};

export const KODE_PEMILIK = { IVP: 'A', MVI: 'B', UMP: 'C', MLDS: 'D', OSS: 'E' };
const kode = k => KODE_PEMILIK[k];

export const GANTI_POLA = [
  [/Work Management PTS IVP/g, 'Work Management'],
  [/ (?:—|\\u2014) PTS IVP(?=[*'_`])/g, ''],
  [/Request Schedule PTS IVP_/g, 'Request Schedule_'],
  [/PTS IVP — (Key Performance Indicators|Equipment Tracking)/g, '$1'],
  [/subtitle="PTS IVP & MVI"/g, 'subtitle="Laporan harian tim"'],
  [/(Incentive Team|Summary Incentive|'Manager) PTS IVP/g, '$1'],
  [/PRODID:-\/\/PTS IVP\/\//g, 'PRODID:-//'],
  [/(?:Team|tim) PTS IVP, UMP & MVI/g, 'tim'],
  [/(🏠|🌐) ?(MVI|IVP)\b/gu, (_, ikon, k) => `${ikon} Brand ${kode(k)}`],
  [/\b(MVI|IVP) (\((?:House|Global) Brand\)|saja)/g, (_, k, ekor) => `Brand ${kode(k)} ${ekor}`],
  [/\bMVI \+ IVP\b/g, 'Brand B + Brand A'],
  [/\((MVI|IVP)\)/g, (_, k) => `(Brand ${kode(k)})`],
  [/Microvision/g, 'Brand B'],
  [/IVP & MVI Account \(Sales Internal: IVP\/MVI\/MLDS\)/g, 'Sales Internal'],
  [/IVP & MVI Account/g, 'Sales Internal'],
  [/IVP Sales [Ii]nternal/g, 'Sales Internal'],
  [/short: '(MVI|IVP)'/g, (_, k) => `short: 'Brand ${kode(k)}'`],
  [/(mapping|akun) IVP\b/g, '$1 sales internal'],
  [/Tambah IVP Mapping/g, 'Tambah Mapping'],
  [/\{maps\.length\} IVP</g, '{maps.length} sales<'],
  [/Sales (Handle|Account) \(IVP \/ MVI\)/g, 'Sales $1 (Brand A / Brand B)'],
  [/── (IVP|MVI) ──/g, (_, k) => `── Brand ${kode(k)} ──`],
  [/Cari nama sales \(IVP \/ MVI\)/g, 'Cari nama sales internal'],
  [/Tim Internal \/ IVP/g, 'Tim Internal'],
  [/ \(mis\. IVP\)/g, ''],
  [/'Internal IVP'/g, "'Internal'"],
  [/ — IVP & MVI| — IVP(?=<)/g, ''],
  [/subtitle="IVP Product — /g, 'subtitle="'],
  [/dari tim IVP\./g, 'dari tim internal.'],
  [/KPI-IVP-/g, 'KPI-'],
  [/(MVI|IVP) \/ (MVI|IVP) \/ Kedua Brand/g, (_, x, y) => `Brand ${kode(x)} / Brand ${kode(y)} / Kedua Brand`],
  [/MVI, IVP, atau/g, 'Brand B, Brand A, atau'],
  [/PTS (IVP|MVI|UMP)\b/g, (_, k) => `PTS ${kode(k)}`],
  [/\b(IVP|MVI|UMP|MLDS|OSS)\b/g, (_, k) => kode(k)],
];

export const berkasTeks = f => /\.(ts|tsx|js|mjs|cjs|md|sql|css|html)$/.test(f);

export function netralkanTeks(teks) {
  return GANTI_POLA.reduce((s, [re, ke]) => s.replace(re, ke), teks.replace(/\r\n/g, '\n'));
}

export function netralkan(berkas, teks) {
  let s = teks.replace(/\r\n/g, '\n');
  for (const [dari, ke] of GANTI_TEKS[berkas] ?? []) {
    if (!s.includes(dari)) throw new Error(`Teks merek pemilik di ${berkas} berubah, perbarui scripts/master/netral.mjs: ${dari}`);
    s = s.split(dari).join(ke);
  }
  if (TAMBAH_IMPOR[berkas]) {
    const awal = s.match(/^(?:'use client';\n\n?)?/)[0];
    s = awal + TAMBAH_IMPOR[berkas] + s.slice(awal.length);
  }
  return berkasTeks(berkas) ? netralkanTeks(s) : s;
}

const POLA_MEREK = [
  { nama: 'tulisan DWP', re: /(?<![a-z])dwp(?![a-z])/i },
  { nama: 'nama IndoVisual', re: /indo ?visual/i },
  { nama: 'gambar IVP_Background', re: /IVP_Background/ },
  { nama: 'kode tim/brand pemilik', re: /\b(IVP|MVI|UMP|MLDS)\b/ },
  { nama: 'divisi pemilik', re: /VISIONMEDIA|IOC(MEDAN|Pekanbaru|Bandung|JATENG|SEMARANG|Surabaya|Bali)|POSSurabaya|\b(LOCOS|BISOL|HAVS)\b/ },
  { nama: 'nama brand/karyawan pemilik', re: /microvision|presentama|handono|rainata/i },
];

export function cariMerekPemilik(teks) {
  return POLA_MEREK.filter(p => p.re.test(teks)).map(p => p.nama);
}
