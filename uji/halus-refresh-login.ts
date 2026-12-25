import { readFileSync, readdirSync } from 'fs';
import { MEREK_BAWAAN } from '../lib/merek/bawaan';
import { KOLOM_LOGIN } from '../lib/merek/kolom-login';
import { animasiMasuk, isiTeks, varLogin } from '../lib/merek/login';
import { bacaGaya } from './bantu/gaya';

let lulus = 0, gagal = 0;
const cek = (n: string, s: boolean) => { if (s) { lulus++; console.log(`  ok   ${n}`); } else { gagal++; console.log(`  GAGAL ${n}`); } };

const portal = (readFileSync('app/(portal)/_kerangka/KerangkaPortal.tsx', 'utf8') + readFileSync('app/(portal)/_kerangka/useKerangkaPortal.ts', 'utf8') + readFileSync('app/(portal)/_kerangka/GerbangPortal.tsx', 'utf8'));
const sidebar = readFileSync('app/(portal)/_kerangka/SidebarPortal.tsx', 'utf8');
const berkasMasuk = ['LayarMasuk.tsx', 'SapaanMasuk.tsx', 'useLayarMasuk.ts', 'LangkahDuaFaktor.tsx', ...readdirSync('app/(portal)/_kerangka/login').map(f => `login/${f}`)];
const masuk = berkasMasuk.map(f => readFileSync(`app/(portal)/_kerangka/${f}`, 'utf8')).join('\n');
const cssLogin = readFileSync('app/gaya/login/login.css', 'utf8');
const css = bacaGaya();

console.log('\n1. Menu tanpa penundaan buatan');
cek('tidak ada state/penanda menuLoading', !/menuLoading/.test(portal) && !/menuLoading/.test(sidebar));
cek('tidak ada setTimeout 400 ms untuk menu', !/setTimeout\([\s\S]{0,400}\}, 400\)/.test(portal));
cek('daftar menu dihitung dengan useMemo dari isi menu', /const visibleMenuItems: MenuItem\[\] = useMemo\(/.test(portal) && /\[kunciMenu(, lisensi)?(, daftarMenu)?\]/.test(portal));
cek('Full Access / tanpa allowed_menus -> semua menu', /!allowedMenus \|\| hasFullAccess\(currentUser\)/.test(portal));
cek('urutan menu mengikuti DAFTAR_MENU', /terapkanNamaMenu\(DAFTAR_MENU,/.test(portal) && /daftarMenu\.filter\(m => izin\.includes\(m\.key\)\)/.test(portal));

console.log('\n2. Refresh: tampil dulu, segarkan di latar belakang');
const awalLoad = portal.indexOf('const load = async () => {');
const load = portal.slice(awalLoad, portal.indexOf('\n    load();', awalLoad));
const iTampil = load.search(/setLoading\(false\);\s+try \{/);
const iProfil = load.indexOf("supabase.from('users').select('id,username");
cek('setLoading(false) SEBELUM kueri profil', iTampil > 0 && iProfil > iTampil);
cek('profil & pimpinan dimuat bersamaan (Promise.all)', /Promise\.all\(\[\s*supabase\.from\('users'\)\.select\('id,username/.test(load));
cek('objek user hanya diganti bila isinya berubah', /beda \? \{ \.\.\.lama, \.\.\.segar \} : lama/.test(load));
cek('efek dibatalkan saat unmount', /useEffect\(\(\) => \{\s+let batal = false;\s+const load = async/.test(portal) && /load\(\);\s+return \(\) => \{ batal = true; \};/.test(portal));
cek('sesi tab dipakai lebih dulu, cookie hanya bila kosong', /let parsed = getSession<User>\(\);\s*if \(!adaSesi\) \{[^\n]*return; \}\s*if \(!parsed\) parsed = await verifySessionFromCookie/.test(load));
cek('layar memuat tanpa kartu & tertunda 200 ms', /animation: 'fadeIn 400ms ease 200ms both'/.test(portal) && !/Memuat portal\.\.\./.test(portal));

console.log('\n3. Animasi sukses login');
cek('animasi lama (bongkar / koper / clip-path) hilang', !/lc-bongkar|lc-dasbor-muncul|lcDasborMuncul|lcBongkar/.test(css + masuk + portal));
const m = { ...MEREK_BAWAAN };
cek('lama animasi dari Pengaturan Merek', /window\.setTimeout\(onSelesai, pakaiAnimasi \? animasiMasuk\(merek\)\.milidetik : 0\)/.test(masuk));
cek('lama animasi dibatasi 2 - 7 detik', animasiMasuk(m).milidetik === 3600 && animasiMasuk({ ...m, durasiAnimasiLogin: '99' }).milidetik === 7000);
cek('animasi bisa dimatikan', animasiMasuk({ ...m, animasiMasukLogin: 'mati' }).milidetik === 0);
cek('huruf kosong -> sapaan saja', animasiMasuk({ ...m, teksHurufLogin: '-' }).jenis === 'sapaan');
cek('sapaan memakai nama depan', /setNamaSapa\(/.test(masuk) && isiTeks(m, m.sapaanLogin, { nama: 'Budi' }) === 'Selamat datang, Budi' && isiTeks(m, m.sapaanLogin, { nama: '' }) === 'Selamat datang');
cek('sapaan juga tampil saat dashboard dibuka lalu memudar', /<SapaanMasuk mode="pamit"/.test(portal));

console.log('\n4. Login diatur dari panel admin, bukan dari komponen');
const teksJsx = masuk.match(/>\s*[A-Z][a-z]+[^<>{}=;()]*</g) ?? [];
cek(`tidak ada teks tertulis di komponen login (${teksJsx.slice(0, 3).join(' ')})`, teksJsx.length === 0);
cek('tidak ada warna hex di komponen login', !/#[0-9a-f]{6}\b/i.test(masuk));
cek('setiap kunci login unik & punya nilai awal', new Set(KOLOM_LOGIN.map(k => k.kunci)).size === KOLOM_LOGIN.length && KOLOM_LOGIN.every(k => k.bawaan));
const gaya = varLogin(m) as Record<string, string>;
const dipakai = [...new Set(cssLogin.match(/var\(--[a-zA-Z0-9]+(?:Login)\b/g) ?? [])].map(x => x.slice(4));
cek('semua variabel Pengaturan Merek di login.css tersedia', dipakai.length > 20 && dipakai.every(v => v in gaya));
cek('semua warna & gambar login dipakai di login.css / komponen', KOLOM_LOGIN.filter(k => k.jenis === 'warna' || k.jenis === 'gambar').every(k => cssLogin.includes(`--${k.kunci})`) || masuk.includes(k.kunci)));

console.log('\n5. Dashboard sesudah sapaan');
const dasbor = /\.lc-dasbor-pudar \{[^}]*\}\s*@keyframes lcDasborPudar \{[^}]*\}/.exec(css)?.[0] ?? '';
cek('dashboard hanya opacity (tanpa transform/clip-path di akar)', dasbor !== '' && !/transform|clip-path|scale|translate/.test(dasbor));
cek('gerak dikurangi: animasi dimatikan', /prefers-reduced-motion: reduce\) \{ \.lc-dasbor-pudar \{ animation: none; \} \}/.test(css) && /prefers-reduced-motion: reduce\) \{\s*\.lm-sapa\.skala-asli \{ display: none; \}/.test(cssLogin));
cek('dashboard memakai kelas pudar & dilepas lagi', (portal.match(/lc-dasbor-pudar/g) ?? []).length === 3 && /setDasborMuncul\(false\), 1200\)/.test(portal));

console.log(`\n${gagal ? 'GAGAL' : 'OK'}: ${lulus} lulus, ${gagal} gagal`);
process.exit(gagal ? 1 : 0);
