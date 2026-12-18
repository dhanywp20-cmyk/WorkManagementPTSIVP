import { execSync } from 'node:child_process';
import { copyFileSync, existsSync, mkdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import path from 'node:path';

const arg = n => { const i = process.argv.indexOf(`--${n}`); return i > 0 ? process.argv[i + 1] : undefined; };
const akar = process.cwd();
if (!existsSync(path.join(akar, 'scripts/lisensi/manager/utama.ts'))) {
  console.error('Jalankan dari folder repo: node scripts/lisensi/manager/bangun-exe.mjs [--keluar "<folder>"]');
  process.exit(1);
}
const keluar = path.resolve(arg('keluar') ?? 'dist/license-manager');
const kerja = path.join(akar, 'dist', '.lm-bangun');
const nama = process.platform === 'win32' ? 'License-Manager-WM.exe' : 'license-manager-wm';
rmSync(kerja, { recursive: true, force: true });
mkdirSync(kerja, { recursive: true });
mkdirSync(keluar, { recursive: true });

const jalan = (perintah, opsi = {}) => execSync(perintah, { cwd: kerja, stdio: 'inherit', ...opsi });
const relatif = p => path.relative(kerja, path.join(akar, p)).split(path.sep).join('/');

console.log('1/4 Membundel kode License Manager…');
jalan(`npx --yes esbuild@0.25.10 ${relatif('scripts/lisensi/manager/utama.ts')} --bundle --platform=node --format=cjs --target=node22 --outfile=lm.cjs --log-level=warning`);
copyFileSync(path.join(akar, 'scripts/lisensi/manager/tampilan.html'), path.join(kerja, 'tampilan.html'));
const aset = JSON.parse(readFileSync(path.join(akar, 'scripts/lisensi/manager/aset.json'), 'utf8'));
for (const [nama, berkas] of Object.entries(aset)) copyFileSync(path.join(akar, berkas), path.join(kerja, nama));

console.log('2/4 Menyiapkan blob aplikasi…');
writeFileSync(path.join(kerja, 'sea.json'), JSON.stringify({
  main: 'lm.cjs', output: 'lm.blob', disableExperimentalSEAWarning: true, useSnapshot: false, useCodeCache: false,
  assets: { 'tampilan.html': 'tampilan.html', ...Object.fromEntries(Object.keys(aset).map(n => [n, n])) },
}, null, 2));
jalan(`"${process.execPath}" --experimental-sea-config sea.json`);

console.log('3/4 Menyalin runtime Node…');
copyFileSync(process.execPath, path.join(kerja, nama));

console.log('4/4 Menyuntikkan aplikasi ke file .exe…');
jalan(`npx --yes postject@1.0.0-alpha.6 ${nama} NODE_SEA_BLOB lm.blob --sentinel-fuse NODE_SEA_FUSE_fce680ab2cc467b6e072b8b5df1996b2${process.platform === 'darwin' ? ' --macho-segment-name NODE_SEA' : ''}`);

const hasil = path.join(keluar, nama);
copyFileSync(path.join(kerja, nama), hasil);
rmSync(kerja, { recursive: true, force: true });
console.log(`\nSelesai: ${hasil} (${Math.round(statSync(hasil).size / 1048576)} MB)`);
console.log('Klik dua kali untuk menjalankan. Data (terenkripsi) tersimpan di folder data-license-manager di samping file ini.');
