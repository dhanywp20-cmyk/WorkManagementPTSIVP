import { execFileSync } from 'node:child_process';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { berkasMasuk, rapikanPaket } from '../scripts/master/inti.mjs';
import { BUANG_BERKAS, FOLDER_CONTOH, GANTI_GAMBAR, GANTI_TEKS, TAMBAH_BERKAS, cariMerekPemilik, netralkan } from '../scripts/master/netral.mjs';
import { MEREK_BAWAAN } from '../lib/merek/bawaan';
import { blokBaru, bersihkanDok, dokBaru } from '../lib/sld/dok';

let lulus = 0, gagal = 0;
const cek = (n: string, s: boolean, info = '') => { if (s) { lulus++; console.log(`  ok   ${n}`); } else { gagal++; console.log(`  GAGAL ${n}${info ? `\n        ${info}` : ''}`); } };

console.log('\nPlatform master tetap memakai merek pemilik');
cek('logo, latar, kredit & penyetuju bawaan master tidak berubah', MEREK_BAWAAN.logoUrl === '/logo-mark.png' && MEREK_BAWAAN.gambarLatarDasbor === '/IVP_Background.png'
  && MEREK_BAWAAN.kredit === 'Created by DWP' && MEREK_BAWAAN.penyetujuDokumen === 'DWP' && MEREK_BAWAAN.namaPerusahaan === 'IndoVisual Professional Tools');
cek('gambar asli pemilik tetap ada di public/', ['public/logo-mark.png', 'public/IVP_Background.png', 'public/login/gedung.webp', 'public/sld/watermark.png'].every(existsSync));

console.log('\nPenyetuju dokumen SLD & LED dari Pengaturan Merek');
cek('SLD baru memakai nama penyetuju yang diatur', dokBaru('Andi', 'Budi Santoso').blok.disetujui === 'Budi Santoso' && blokBaru().disetujui === 'DWP');
cek('draf lama yang kosong diisi nama penyetuju yang diatur', bersihkanDok({ ...dokBaru(), blok: { ...dokBaru().blok, disetujui: '' } }, 'Rina')!.blok.disetujui === 'Rina');
const led = readFileSync('app/(portal)/tools-team/_components/led/useEksporLED.ts', 'utf8');
cek('ekspor LED tidak lagi menulis DWP langsung', !/'DWP'/.test(led) && (led.match(/merek\(\)\.penyetujuDokumen/g) ?? []).length === 3);
cek('isian Nama Penyetuju Dokumen ada di Pengaturan Merek', /label="Nama Penyetuju Dokumen"[^\n]*penyetujuDokumen/.test(readFileSync('app/(portal)/dashboard/_components/modal-merek.tsx', 'utf8')));

console.log('\nPaket jual bersih dari merek pemilik');
cek('pemindai mengenali DWP, token dwp_ & IndoVisual tanpa salah tangkap', cariMerekPemilik('Created by DWP').length === 1 && cariMerekPemilik("AWALAN = 'dwp_'").length === 1
  && cariMerekPemilik('PT Indovisual Group').length === 1 && cariMerekPemilik('<Cell N="ShdwPattern"/>').length === 0);
cek('gambar contoh lengkap', [...Object.values(GANTI_GAMBAR), ...Object.values(TAMBAH_BERKAS)].every(f => existsSync(`${FOLDER_CONTOH}${f}`)));
cek('setiap gambar pemilik yang diganti memang ada', Object.keys(GANTI_GAMBAR).every(existsSync));
cek('gambar latar & logo lama pemilik serta alat pembuat paket tidak ikut', /!BUANG_BERKAS\.includes\(f\)/.test(readFileSync('scripts/master/buat-master.mjs', 'utf8'))
  && BUANG_BERKAS.includes('public/IVP_Background.png') && !berkasMasuk('scripts/master/netral.mjs') && !berkasMasuk(`${FOLDER_CONTOH}gedung.webp`));

const bawaan = netralkan('lib/merek/bawaan.ts', readFileSync('lib/merek/bawaan.ts', 'utf8'));
cek('bawaan paket: tanpa kredit & penyetuju, latar contoh', /kredit: '',/.test(bawaan) && /penyetujuDokumen: '',/.test(bawaan) && /gambarLatarDasbor: '\/latar-dasbor\.webp'/.test(bawaan) && /logoUrl: '\/logo-mark\.png'/.test(bawaan));

const TEKS = /\.(ts|tsx|js|mjs|cjs|json|md|sql|txt|example|yml|yaml|html|css|svg)$/;
const daftar = execFileSync('git', ['ls-files', '-z'], { encoding: 'utf8' }).split('\0').filter(Boolean).filter(berkasMasuk)
  .filter(f => !BUANG_BERKAS.includes(f) && !GANTI_GAMBAR[f as keyof typeof GANTI_GAMBAR] && TEKS.test(f) && existsSync(f));
const panduan = readdirSync('docs/master').map(f => `docs/master/${f}`);
const sisa: string[] = [];
const gagalGanti: string[] = [];
for (const f of [...daftar, ...panduan]) {
  let isi = readFileSync(f, 'utf8');
  if (f === 'package.json') isi = rapikanPaket(isi);
  if (f in GANTI_TEKS) {
    try { isi = netralkan(f, isi); } catch (e) { gagalGanti.push((e as Error).message); continue; }
  }
  const temuan = cariMerekPemilik(isi);
  if (temuan.length) sisa.push(`${f}: ${temuan.join(', ')}`);
}
cek('semua teks merek pemilik masih ditemukan pembuat paket', gagalGanti.length === 0, gagalGanti.join('\n        '));
cek('tidak ada DWP / IndoVisual tersisa di berkas yang ikut paket', sisa.length === 0, sisa.join('\n        '));

console.log(`\n${gagal ? 'GAGAL' : 'OK'}: ${lulus} lulus, ${gagal} gagal`);
process.exit(gagal ? 1 : 0);
