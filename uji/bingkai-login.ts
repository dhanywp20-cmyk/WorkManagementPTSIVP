import { readFileSync } from 'node:fs';
import { bacaGaya } from './bantu/gaya';

let lulus = 0, gagal = 0;
const cek = (n: string, s: boolean) => { if (s) { lulus++; console.log(`  ok   ${n}`); } else { gagal++; console.log(`  GAGAL ${n}`); } };
const baca = (p: string) => readFileSync(p, 'utf8').replace(/\r\n/g, '\n');
const tanpaKomentar = (s: string) => s.replace(/\/\*[\s\S]*?\*\//g, '');

const tema = tanpaKomentar(baca('app/gaya/tema/bingkai-login.css'));
const css = bacaGaya();
const notif = baca('app/(portal)/dashboard/_components/notifikasi/NotificationBar.tsx');

console.log('\nBingkai biru login: hanya bingkai, isi tetap berwarna');
cek('hanya gaya Matte terang di platform utama', tema.includes('html.gaya-matte:not(#m):not(.gelap):not(.tema-studio) {'));
cek('warna penanda kartu, segmen, piket & kinerja tidak ditimpa', !/--aksen-k|data-aksen|bb-segmen|bb-piket|bb-kinerja|bb-tindak|bb-fokus|data-kartu3d|--color-/.test(tema));
cek('bentuk tombol menu sidebar terbuka tidak ditimpa', !/\.menu-3d(?!\.h-9)/.test(tema));
cek('sidebar ciut: ikon polos tanpa bulatan, menu aktif kotak membulat', /\.sidebar-3d:not\(\.sidebar-lebar\) \{/.test(tema) && /\.menu-3d\.h-9:not\(\[aria-current\]\) \{ background: transparent !important/.test(tema));
cek('status Daily Report tetap hijau, toska, oranye', baca('app/(portal)/dashboard/_components/widgets/RingkasanTim.tsx').includes("manual: '#16a34a', otomatis: '#0d9488', kosong: '#ea580c'"));

console.log('\nHeader & sidebar');
cek('ikon & angka lencana memakai warna khas menunya', /\.notif-pil \.notif-pil-ikon \{ color: var\(--warna\); \}/.test(css) && /\.notif-pil\[data-ada\] \.notif-hitung \{\n\s*background: var\(--warna/.test(css));
cek('tiap menu punya warna lencana yang berbeda', new Set([...notif.matchAll(/<NotifBell [^>]*color="(#[0-9a-f]{6})"/g)].map(m => m[1])).size === 4);
cek('sidebar platform utama ramping, paket jual tetap', css.includes('.sidebar-lebar { width: 272px; }') && css.includes('html:not(.tema-studio) .sidebar-lebar { width: 218px; }'));
cek('platform utama tanpa footer supaya isi menu lebih tinggi', !/\{renderNavBawah\(\)\}\n\n {6}<FooterPlatform/.test(baca('app/(portal)/_kerangka/KerangkaPortal.tsx')));
cek('kolom pencarian lebar di desktop', /html:not\(\.tema-studio\) \.kepala-3d \.cari-pemicu \{ width: clamp\(220px/.test(css));

console.log(`\n${gagal ? 'GAGAL' : 'OK'}: ${lulus} lulus, ${gagal} gagal`);
if (gagal) process.exit(1);
