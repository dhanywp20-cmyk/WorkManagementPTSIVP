export const FOLDER_CONTOH = 'scripts/master/merek-contoh/';

export const BUANG_BERKAS = ['public/IVP_Background.png', 'public/IVP_Backgroundd.png', 'public/logo-workflow.png'];

export const GANTI_GAMBAR = {
  'public/logo-mark.png': 'logo-mark.png',
  'public/favicon.ico': 'favicon.ico',
  'public/icons/apple-touch-icon.png': 'apple-touch-icon.png',
  'public/icons/badge-96.png': 'badge-96.png',
  'public/icons/icon-192.png': 'icon-192.png',
  'public/icons/icon-512.png': 'icon-512.png',
  'public/icons/icon-maskable-512.png': 'icon-maskable-512.png',
  'public/login/gedung.webp': 'gedung.webp',
  'public/login/gedung-biru.webp': 'gedung-biru.webp',
  'public/sld/watermark.png': 'watermark.png',
};

export const TAMBAH_BERKAS = { 'public/latar-dasbor.webp': 'latar-dasbor.webp' };

const AV = 'AV Solution Tools';

export const GANTI_TEKS = {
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
  'app/(portal)/tools-team/_components/desain3d/bangun/tekstur.ts': [["tulis('PTS IndoVisual · pratinjau',", "tulis('Pratinjau',"]],
  'app/(portal)/tools-team/_components/led/daya/svg.ts': [[`IndoVisual Professional Tools — ${AV} · `, `${AV} · `]],
  'app/(portal)/tools-team/_components/sld/PengaturanWatermark.tsx': [['title="Kembali ke logo IndoVisual"', 'title="Kembali ke logo bawaan"']],
  'app/api/asisten/draf-daily-report/route.ts': [['teknisi/tim PTS IndoVisual dalam', 'teknisi/tim dalam']],
  'app/api/asisten/route.ts': [['Work Management Platform milik tim PTS IndoVisual.', 'Work Management Platform milik tim Anda.']],
  'lib/lembar-cetak.ts': [[`l.kaki ?? 'IndoVisual Professional Tools — ${AV}'`, `l.kaki ?? '${AV}'`]],
  'lib/lembar-svg.ts': [[`l.kaki ?? 'IndoVisual Professional Tools — ${AV}'`, `l.kaki ?? '${AV}'`]],
  'lib/notifikasi/web-push-server.ts': [["'mailto:admin@indovisual.local'", "'mailto:admin@example.com'"]],
  'lib/perbandingan/prompt.ts': [
    ['at PT Indovisual Group (Indonesia)', 'at an audio-visual solutions company in Indonesia'],
    ['purpose for PT Indovisual Group.', 'purpose for the sales team.'],
  ],
};

const TAMBAH_IMPOR = {
  'app/(portal)/kpi-team/_components/ekspor-kpi.ts': "import { merek } from '@/lib/merek/inti';\n",
};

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
  return s;
}

const POLA_MEREK = [
  { nama: 'tulisan DWP', re: /(?<![a-z])dwp(?![a-z])/i },
  { nama: 'nama IndoVisual', re: /indo ?visual/i },
  { nama: 'gambar IVP_Background', re: /IVP_Background/ },
];

export function cariMerekPemilik(teks) {
  return POLA_MEREK.filter(p => p.re.test(teks)).map(p => p.nama);
}
