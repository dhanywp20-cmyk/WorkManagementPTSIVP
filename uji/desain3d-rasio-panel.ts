import { readFileSync } from 'fs';
import { bendaBaru, efekRasio, gantiRasioProyektor, lebarGambarDi, rasioGambarProyektor, type Benda, type RasioProyektor, type ResolusiProyektor } from '../app/(portal)/tools-team/_components/desain3d/inti';

let lulus = 0, gagal = 0;
const cek = (n: string, s: boolean, ket = '') => { if (s) { lulus++; console.log(`  ok   ${n}`); } else { gagal++; console.log(`  GAGAL ${n}${ket ? ` - ${ket}` : ''}`); } };
const dekat = (a: number, b: number) => Math.abs(a - b) < 1e-6;
const D3 = 'app/(portal)/tools-team/_components/desain3d/';

const proyektor = (resolusiProyektor?: ResolusiProyektor, rasioProyektor: RasioProyektor = '16:9') =>
  ({ ...bendaBaru('proyektor', { x0: 0, p: 8, l: 6, t: 3 }), resolusiProyektor, rasioProyektor }) as Benda;
const ganti = (b: Benda, r: RasioProyektor) => ({ ...b, ...gantiRasioProyektor(b, r) }) as Benda;
const ukuran = (b: Benda, jarak = 4) => { const w = lebarGambarDi(b, jarak); return { w, h: w * rasioGambarProyektor(b) }; };

console.log('\n1. Panel 16:9 (Full HD): sinyal 16:10 = tinggi tetap, lebar menyempit (pillarbox)');
{
  const a = proyektor('FHD'), b = ganti(a, '16:10'), ua = ukuran(a), ub = ukuran(b), e = efekRasio(b);
  cek('tinggi gambar tetap', dekat(ua.h, ub.h), `${ua.h} vs ${ub.h}`);
  cek('lebar gambar 90%', dekat(ub.w / ua.w, 0.9), `${ub.w / ua.w}`);
  cek('dijelaskan sebagai pillarbox 90% lebar panel', e.jenis === 'pillarbox' && dekat(e.bagian.lebar, 0.9) && e.panel === '16:9' && e.namaPanel === 'Full HD 1920 × 1080');
  cek('saran panel 16:10 seukuran: WUXGA 1920 × 1200', e.saran === 'WUXGA 1920 × 1200', String(e.saran));
}

console.log('\n2. Panel 16:10 (WUXGA): sinyal 16:10 dari 16:9 = lebar tetap, tinggi bertambah');
{
  const a = proyektor('WUXGA'), b = ganti(a, '16:10'), ua = ukuran(a), ub = ukuran(b);
  cek('lebar tetap', dekat(ua.w, ub.w));
  cek('tinggi bertambah 16:9 -> 16:10', dekat(ub.h / ua.h, 10 / 9), `${ub.h / ua.h}`);
  cek('16:9 di panel 16:10 = letterbox 90% tinggi, saran Full HD', efekRasio(a).jenis === 'letterbox' && dekat(efekRasio(a).bagian.tinggi, 0.9) && efekRasio(a).saran === 'Full HD 1920 × 1080');
  cek('16:10 memenuhi panel', efekRasio(b).jenis === 'penuh' && efekRasio(b).saran === null);
}

console.log('\n3. Resolusi panel kosong: panel ikut sinyal, lebar tetap, tinggi berubah');
{
  const a = proyektor(), b = ganti(a, '16:10'), ua = ukuran(a), ub = ukuran(b);
  cek('lebar tetap & tinggi bertambah', dekat(ua.w, ub.w) && dekat(ub.h / ua.h, 10 / 9));
  cek('dijelaskan "ikut"', efekRasio(b).jenis === 'ikut' && efekRasio(b).namaPanel === null);
}

console.log('\n4. Letterbox & saran resolusi');
{
  const e = efekRasio(proyektor('FHD', '21:9'));
  cek('21:9 di panel 16:9 = letterbox 75% tinggi, tanpa saran (tidak ada panel 21:9)', e.jenis === 'letterbox' && dekat(e.bagian.tinggi, 0.75) && e.saran === null);
  cek('4K + 16:10 menyarankan 4K+ 3840 × 2400', efekRasio(proyektor('4K', '16:10')).saran === '4K+ 3840 × 2400');
  cek('Full HD + 4:3 menyarankan SXGA+ (lebar terdekat)', efekRasio(proyektor('FHD', '4:3')).saran === 'SXGA+ 1400 × 1050');
}

console.log('\n5. Panel atur proyektor menjelaskan efek rasio');
{
  const atur = readFileSync(`${D3}panel/benda/AturProyektor.tsx`, 'utf8'), pj = readFileSync(`${D3}panel/benda/PenjelasanRasio.tsx`, 'utf8');
  cek('penjelasan tepat di bawah pilihan rasio sinyal', /Rasio sinyal \(aspect ratio\)[\s\S]{0,300}<PenjelasanRasio b=\{b\} semua=\{semua\} ruang=\{ruang\} \/>/.test(atur));
  cek('judul menyebut sisi yang tetap & yang berubah', pj.includes('Tinggi tetap, lebar gambar jadi') && pj.includes('Lebar tetap, tinggi gambar jadi'));
  cek('menampilkan ukuran sekarang & ukuran bila sinyal = panel', pj.includes('h.lebar / e.bagian.lebar') && pj.includes('h.tinggi / e.bagian.tinggi'));
}

console.log(`\n${gagal ? 'GAGAL' : 'OK'}: ${lulus} lulus, ${gagal} gagal`);
if (gagal) process.exit(1);
