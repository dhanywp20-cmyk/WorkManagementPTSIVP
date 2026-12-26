import { readFileSync } from 'node:fs';
import { bacaGaya } from './bantu/gaya';

let lulus = 0, gagal = 0;
const cek = (n: string, s: boolean) => { if (s) { lulus++; console.log(`  ok   ${n}`); } else { gagal++; console.log(`  GAGAL ${n}`); } };
const B = 'app/(portal)/dashboard/_components/';
const baca = (p: string) => readFileSync(p, 'utf8').replace(/\r\n/g, '\n');

const gerbang = baca(`${B}beranda/kesiapan.ts`);
const akar = baca(`${B}widgets/PermissionAwareDashboard.tsx`);
const isi = baca(`${B}beranda/IsiBeranda.tsx`);
const css = bacaGaya();

console.log('\nDashboard masuk satu kali, tidak bertahap per sumber data');
cek('isi disembunyikan sampai gerbang siap', /\.dasbor-3d:not\(\[data-siap="ya"\]\) \.bb-wadah \{ visibility: hidden; \}/.test(css) && akar.includes("data-siap={siap ? 'ya' : pertama ? 'awal' : 'ulang'}"));
cek('animasi baru mulai setelah siap', /\.dasbor-3d:not\(\[data-siap="ya"\]\) :is\(\.bb-wadah, \.bb-wadah \*[^{]*\{ animation: none !important;/.test(css));
cek('ukuran tulisan tidak ikut mengecil saat isi bertambah', !/\bzoom\b|useSkalaMuat|scale\(/.test(akar) && !/\.bb-wadah[^{]*\{[^}]*\b(zoom|scale)\b/.test(css));
cek('gerbang diperiksa sejak halaman dipasang', /useEffect\(\(\) => \{ periksa\(\); \}, \[periksa\]\);/.test(gerbang));
cek('sumber yang lambat tidak menahan halaman lebih dari 6 detik', /BATAS_MS = 6000/.test(gerbang) && /setTimeout\(\(\) => setSiap\(true\), BATAS_MS\)/.test(gerbang));
cek('KPI, sorotan modul & daftar tim ditunggu', ["useTungguData(loading, 'kpi')", 'useTungguData(s.loading)', 'useTungguData(tim.loading)'].every(t => isi.includes(t)));
cek('kinerja mingguan & jadwal minggu ditunggu', [`${B}beranda/KartuKinerjaTim.tsx`, `${B}sales/JadwalMingguWidget.tsx`].every(p => baca(p).includes('useTungguData(')));
cek('widget yang menampilkan <Loading /> ikut ditunggu', /export function Loading\(\) \{\n {2}useTungguData\(true\);/.test(baca(`${B}widgets/Primitives.tsx`)));
cek('ajakan Telegram & susunan widget dilepas walau gagal', /finally \{\n\s*if \(!batal\) catat\('ajakan', false\)/.test(akar) && /muatDasborWidget\(\)\.finally/.test(akar));
cek('muat ulang berkala tidak mengembalikan kerangka kosong', isi.includes('const loading = sedangMuat && !kpi;'));
cek('akun tanpa akses Analytics mendapat keterangan akses, bukan pesan gagal', /scope\.kind === 'none' \? \(\s*<p [^>]*>\s*Ringkasan tim hanya tampil untuk akun dengan akses Analytics Dashboard\./.test(isi));
cek('tanpa data KPI, "Perlu ditindak" tidak berdenyut selamanya', isi.includes('const tindak = loading || s.loading ? null'));

console.log(`\n${gagal ? 'GAGAL' : 'OK'}: ${lulus} lulus, ${gagal} gagal`);
if (gagal) process.exit(1);
