import { readFileSync } from 'node:fs';
import { DAFTAR_MENU } from '../app/(portal)/_kerangka/DaftarMenu';
import { NAMA_BAWAAN_MENU, gantiTeksMenu, kunciDariJudul, rapikanNamaMenu, terapkanNamaMenu, BATAS_JUDUL_MENU } from '../lib/merek/nama-menu';

let lulus = 0, gagal = 0;
const cek = (nama: string, syarat: boolean, ket = '') => {
  if (syarat) { lulus++; console.log(`  ok    ${nama}`); } else { gagal++; console.log(`  GAGAL ${nama}${ket ? ` — ${ket}` : ''}`); }
};
const baca = (f: string) => readFileSync(f, 'utf8');

console.log('Merapikan isian');
const rapi = rapikanNamaMenu({
  'incentive-pts': { judul: '  Insentif   Teknisi ', deskripsi: '' },
  'daily-report': { judul: 'x'.repeat(90) },
  'BUKAN KUNCI': { judul: 'Jahat' },
  'tech-note': { judul: '', deskripsi: '' },
  'kpi-team': 'bukan objek',
});
cek('spasi dirapikan', rapi['incentive-pts']?.judul === 'Insentif Teknisi');
cek('kolom kosong tidak disimpan', !('deskripsi' in (rapi['incentive-pts'] ?? {})));
cek(`judul dipotong ${BATAS_JUDUL_MENU} karakter`, rapi['daily-report']?.judul?.length === BATAS_JUDUL_MENU);
cek('kunci tidak sah & isian kosong dibuang', !('BUKAN KUNCI' in rapi) && !('tech-note' in rapi) && !('kpi-team' in rapi));
cek('nilai bukan objek aman', JSON.stringify(rapikanNamaMenu(null)) === '{}' && JSON.stringify(rapikanNamaMenu(['a'])) === '{}');

console.log('\nMenerapkan ke daftar menu');
const nama = { 'incentive-pts': { judul: 'Insentif Teknisi', deskripsi: 'Rekap insentif tim lapangan' }, 'tech-note': { judul: 'Catatan Teknis' } };
const baru = terapkanNamaMenu(DAFTAR_MENU, nama);
const ins = baru.find(m => m.key === 'incentive-pts')!;
cek('judul, keterangan & nama item ikut berganti', ins.title === 'Insentif Teknisi' && ins.description === 'Rekap insentif tim lapangan' && ins.items[0].name === 'Insentif Teknisi');
cek('menu lain tidak berubah', baru.find(m => m.key === 'daily-report')!.title === 'Daily Report');
cek('tanpa nama sendiri daftar asli dipakai apa adanya', terapkanNamaMenu(DAFTAR_MENU, {}) === DAFTAR_MENU);
cek('daftar asli tidak termutasi', DAFTAR_MENU.find(m => m.key === 'incentive-pts')!.title === 'Incentive PTS');

console.log('\nTeks judul halaman & layar memuat');
cek('layar memuat', gantiTeksMenu(nama, 'Memuat Incentive PTS…') === 'Memuat Insentif Teknisi…');
cek('nama terpanjang diganti dulu', gantiTeksMenu(nama, 'Tech Note R&D') === 'Catatan Teknis');
cek('tidak terganti dua kali', gantiTeksMenu({ 'tech-note': { judul: 'Daily Report Teknis' }, 'daily-report': { judul: 'Laporan Harian' } }, 'Tech Note R&D · Daily Report') === 'Daily Report Teknis · Laporan Harian');
cek('teks tanpa nama menu tidak berubah', gantiTeksMenu(nama, 'Notifications') === 'Notifications');
cek('kunci dari judul halaman', kunciDariJudul('Incentive PTS') === 'incentive-pts' && kunciDariJudul('Ticket Troubleshooting') === 'ticket-troubleshooting' && kunciDariJudul('Lain') === null);

console.log('\nSinkron dengan daftar menu');
const kurang = DAFTAR_MENU.filter(m => NAMA_BAWAAN_MENU[m.key]?.[0] !== m.title).map(m => m.key);
cek('setiap menu punya nama bawaan yang sama dengan judulnya', kurang.length === 0, kurang.join(', '));

console.log('\nTerpasang di tampilan');
cek('sidebar & kartu dashboard memakai nama sendiri', /terapkanNamaMenu\(DAFTAR_MENU, namaMenuKustom\)/.test(baca('app/(portal)/_kerangka/useKerangkaPortal.ts')));
cek('judul halaman modul ikut berganti tanpa galat hidrasi', /gantiTeksMenu\(namaKustom, judulBawaan\)/.test(baca('components/ui/PageHeader.tsx')) && /suppressHydrationWarning/.test(baca('components/ui/PageHeader.tsx')));
cek('layar memuat ikut berganti', /gantiTeksMenu\(useNamaMenu\(\), message\)/.test(baca('components/ui/LoadingScreen.tsx')));
cek('pemilih menu di form akun & profil ikut berganti', /labelMenuSemua\(\)/.test(baca('app/(portal)/dashboard/_components/akun/AccountSettingsInline.tsx')) && /labelMenu\(k\)/.test(baca('app/(portal)/dashboard/_components/profil/UserProfileModal.tsx')));
cek('tab Nama Menu ada di Admin Panel', /activeSection === 'namaMenu' && <NamaMenuInline \/>/.test(baca('app/(portal)/dashboard/_components/admin/AdminPanelModal.tsx')));
cek('nama menu dimuat bersama pengaturan merek', /KUNCI_MEREK, KUNCI_DIVISI, KUNCI_NAMA_MENU/.test(baca('lib/merek/inti.ts')));

console.log(`\n${gagal ? 'ADA GAGAL' : 'OK'}: ${lulus} lulus, ${gagal} gagal`);
process.exit(gagal ? 1 : 0);
