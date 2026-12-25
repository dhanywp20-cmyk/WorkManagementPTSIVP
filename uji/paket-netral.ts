import { execFileSync } from 'node:child_process';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { berkasMasuk, rapikanPaket } from '../scripts/master/inti.mjs';
import { GEDUNG_KECIL, LOGO_RINGAN } from '../lib/merek/gambar';
import { BUANG_BERKAS, FOLDER_CONTOH, GANTI_DATA, GANTI_GAMBAR, KODE_PEMILIK, TAMBAH_BERKAS, cariMerekPemilik, netralkan, netralkanTeks } from '../scripts/master/netral.mjs';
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
cek('isian Nama Penyetuju Dokumen ada di Pengaturan Merek', /label="Nama Penyetuju Dokumen"[^\n]*penyetujuDokumen/.test(readFileSync('app/(portal)/dashboard/_components/merek/MerekSettingInline.tsx', 'utf8')));

console.log('\nPaket jual bersih dari merek pemilik');
cek('pemindai mengenali DWP, token dwp_ & IndoVisual tanpa salah tangkap', cariMerekPemilik('Created by DWP').length === 1 && cariMerekPemilik("AWALAN = 'dwp_'").length === 1
  && cariMerekPemilik('PT Indovisual Group').length === 1 && cariMerekPemilik('<Cell N="ShdwPattern"/>').length === 0);
cek('gambar contoh lengkap', [...Object.values(GANTI_GAMBAR), ...Object.values(TAMBAH_BERKAS)].every(f => existsSync(`${FOLDER_CONTOH}${f}`)));
cek('setiap gambar pemilik yang diganti memang ada', Object.keys(GANTI_GAMBAR).every(existsSync));
cek('versi ringan logo & gedung juga diganti di paket jual', [...Object.values(LOGO_RINGAN), ...Object.values(GEDUNG_KECIL)].every(u => `public${u}` in GANTI_GAMBAR));
cek('gambar latar & logo lama pemilik serta alat pembuat paket tidak ikut', /!BUANG_BERKAS\.includes\(f\)/.test(readFileSync('scripts/master/buat-master.mjs', 'utf8'))
  && BUANG_BERKAS.includes('public/IVP_Background.png') && !berkasMasuk('scripts/master/netral.mjs') && !berkasMasuk(`${FOLDER_CONTOH}gedung.webp`));

const bawaan = netralkan('lib/merek/bawaan.ts', readFileSync('lib/merek/bawaan.ts', 'utf8'));
cek('bawaan paket: tanpa kredit & penyetuju, latar contoh', /kredit: '',/.test(bawaan) && /penyetujuDokumen: '',/.test(bawaan) && /gambarLatarDasbor: '\/latar-dasbor\.webp'/.test(bawaan) && /logoUrl: '\/logo-mark\.png'/.test(bawaan));

console.log('\nTim, brand & divisi pemilik dinetralkan di paket');
const baca = (f: string) => readFileSync(f, 'utf8');
cek('master tetap memakai Team PTS IVP / MVI / UMP & divisi asli', ['IVP', 'MVI', 'UMP'].every(k => baca('lib/kelompok/dasar.ts').includes(`nama: 'Team PTS ${k}', label: 'PTS ${k}'`))
  && /'IVP', 'MVI', 'MLDS'/.test(baca('lib/merek/inti.ts')));
cek('pemindai mengenali kode, divisi & nama pemilik', ['Team PTS IVP', "brand === 'MVI'", "['MLDS']", 'IOCBandung', 'VISIONMEDIA', 'Produk Microvision', 'misal Handono'].every(t => cariMerekPemilik(t).length > 0));
cek('pemindai tidak salah tangkap nama internal kode', ['division_ivp_mappings', 'TabIVP', 'todayIVP', "activeTab === 'ivp'", 'isIVPGuest', 'ivp_handler'].every(t => cariMerekPemilik(t).length === 0));
const kelompok = netralkan('lib/kelompok/dasar.ts', baca('lib/kelompok/dasar.ts'));
cek('tipe tim paket: Team PTS A / B / C (awalan Team PTS dipertahankan untuk fungsi KPI database)', ["nama: 'Team PTS A', label: 'PTS A'", "nama: 'Team PTS B', label: 'PTS B'", "nama: 'Team PTS C', label: 'PTS C'"].every(t => kelompok.includes(t)));
const rute = netralkan('lib/proyek/brand-routing.ts', baca('lib/proyek/brand-routing.ts'));
cek('brand paket: Brand A / Brand B, nama tabel & kolom database tetap', /export type Brand = 'B' \| 'A' \| 'BOTH';/.test(rute) && rute.includes("label: 'Brand A (Global Brand)'")
  && rute.includes("from('division_ivp_mappings')") && rute.includes("select('ivp_id, brand_type')") && rute.includes('res.ivp = pick('));
cek('constraint brand di skema ikut diganti', netralkanTeks("CHECK (incentive_brand_scope = ANY (ARRAY['MVI'::text, 'IVP'::text]))") === "CHECK (incentive_brand_scope = ANY (ARRAY['B'::text, 'A'::text]))");
const divisi: string = netralkan('lib/merek/inti.ts', baca('lib/merek/inti.ts'));
const daftarDivisi = (divisi.match(/DIVISI_BAWAAN: string\[\] = \[([^\]]*)\]/)?.[1] ?? '').match(/'[^']+'/g)?.map(x => x.slice(1, -1)) ?? [];
cek('divisi contoh memuat semua kode yang dipakai logika', Object.values(KODE_PEMILIK).every(k => daftarDivisi.includes(k)) && !daftarDivisi.some(d => /IOC|SGP|VISIONMEDIA/.test(d))
  && netralkan('app/(portal)/ticketing/_components/shared.ts', baca('app/(portal)/ticketing/_components/shared.ts')).includes(divisi.match(/'A', 'B', 'C', 'D', 'E'[^\n]*\n[^\n]*/)?.[0] ?? '-'));
const internal = [...netralkan('lib/pengguna/atasan.ts', baca('lib/pengguna/atasan.ts')).matchAll(/GRUP_INTERNAL = \[([^\]]*)\]/g)].flatMap(m => m[1].match(/'[^']+'/g) ?? []).map(x => x.slice(1, -1)).filter(x => x !== 'PTS');
cek('grup sales internal paket cocok dengan divisi contoh', internal.length === 3 && internal.every(k => daftarDivisi.includes(k)));
const demo = netralkanTeks(baca('scripts/master/demo/DATA-DEMO.sql'));
cek('data demo memakai tim contoh', demo.includes("'Team PTS A'") && demo.includes("'Team PTS B'") && cariMerekPemilik(demo).length === 0);
cek('judul ekspor & pesan WA tanpa PTS IVP', netralkan('lib/jadwal/aturan.ts', baca('lib/jadwal/aturan.ts')).includes('*JADWAL BARU*\\n')
  && netralkan('lib/jadwal/ics.ts', baca('lib/jadwal/ics.ts')).includes("'PRODID:-//Work Management//ID'"));

console.log('\nKatalog proyektor pabrikan tidak ikut paket jual');
cek('master tetap memuat katalog Panasonic, Epson, Vivitek & data badan', Object.keys(GANTI_DATA).every(f => existsSync(f) && JSON.parse(baca(f)).model.length > 0)
  && /KATALOG_PABRIKAN: boolean = true;/.test(baca('lib/av/proyektor/katalog-pabrikan.ts')));
cek('paket memakai katalog kosong', Object.values(GANTI_DATA).every(f => JSON.parse(baca(`${FOLDER_CONTOH}${f}`)).model.length === 0)
  && Object.keys(GANTI_DATA).length === 4);
cek('saklar katalog pabrikan dimatikan di paket', netralkan('lib/av/proyektor/katalog-pabrikan.ts', baca('lib/av/proyektor/katalog-pabrikan.ts')).includes('KATALOG_PABRIKAN: boolean = false;'));
const pakaiKatalog = ['app/(portal)/tools-team/_components/av/KalkulatorProyektor.tsx', 'app/(portal)/tools-team/_components/desain3d/panel/benda/AturProyektor.tsx'];
cek('tombol pilih katalog pabrikan hanya tampil bila saklar menyala', pakaiKatalog.every(f => /\{KATALOG_PABRIKAN && <>\s*<PilihPanasonic/.test(baca(f)))
  && /if \(!KATALOG_PABRIKAN\) return;/.test(baca('app/(portal)/tools-team/_components/desain3d/useKeadaanDesain.ts')));

const D3 = 'app/(portal)/tools-team/_components/desain3d/';
const templateJual = [`${D3}inti/proyektor/lensa-panasonic.ts`, `${D3}inti/template.ts`].map(f => netralkan(f, baca(f))).join('\n');
cek('template Immersive di paket tanpa nama model proyektor & lensa resmi', !/['`][^'`\n]*(Panasonic|PT-[A-Z]*MZ|ET-EL[A-Z]\d)[^'`\n]*['`]/.test(templateJual.replace(/'\.\/lensaPanasonic'/g, '')) && /Proyektor contoh 8\.000 lm/.test(templateJual));
const aturJual = netralkan(`${D3}panel/benda/AturProyektor.tsx`, baca(`${D3}panel/benda/AturProyektor.tsx`));
cek('panel lensa paket mengarahkan ke Pustaka, tanpa contoh model resmi', !/PT-MZ882|pilih model Panasonic/.test(aturJual) && /pilih produk Pustaka/.test(aturJual));

const TEKS = /\.(ts|tsx|js|mjs|cjs|json|md|sql|txt|example|yml|yaml|html|css|svg)$/;
const daftar = execFileSync('git', ['ls-files', '-z'], { encoding: 'utf8' }).split('\0').filter(Boolean).filter(berkasMasuk)
  .filter(f => !BUANG_BERKAS.includes(f) && !GANTI_GAMBAR[f as keyof typeof GANTI_GAMBAR] && !GANTI_DATA[f as keyof typeof GANTI_DATA] && TEKS.test(f) && existsSync(f));
const panduan = readdirSync('docs/master').map(f => `docs/master/${f}`);
const sisa: string[] = [];
const gagalGanti: string[] = [];
for (const f of [...daftar, ...panduan]) {
  let isi = readFileSync(f, 'utf8');
  if (f === 'package.json') isi = rapikanPaket(isi);
  if (!f.startsWith('docs/master/')) {
    try { isi = netralkan(f, isi); } catch (e) { gagalGanti.push((e as Error).message); continue; }
  }
  const temuan = cariMerekPemilik(isi);
  if (temuan.length) sisa.push(`${f}: ${temuan.join(', ')}`);
}
cek('semua teks merek pemilik masih ditemukan pembuat paket', gagalGanti.length === 0, gagalGanti.join('\n        '));
cek('tidak ada DWP, IndoVisual, kode tim/brand & divisi pemilik tersisa di berkas yang ikut paket', sisa.length === 0, sisa.join('\n        '));

console.log(`\n${gagal ? 'GAGAL' : 'OK'}: ${lulus} lulus, ${gagal} gagal`);
process.exit(gagal ? 1 : 0);
