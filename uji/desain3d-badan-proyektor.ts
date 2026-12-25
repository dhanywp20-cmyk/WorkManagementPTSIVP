import { readFileSync } from 'node:fs';
import {
  badanDariKatalog, bendaBaru, ke2D, ke3D, kedalamanDari, lensaDatar, lensaProyektor, pasangBadan, tampak2D, titikBadan, type Benda, type ModelTdc, type Ruang,
} from '../app/(portal)/tools-team/_components/desain3d/inti';
import { isiTampak2D, OPSI_2D_PENUH, tinggiPas } from '../app/(portal)/tools-team/_components/desain3d/ekspor/svg-tampak-2d';

let lulus = 0, gagal = 0;
const cek = (n: string, s: boolean, ket = '') => { if (s) { lulus++; console.log(`  ok   ${n}`); } else { gagal++; console.log(`  GAGAL ${n}${ket ? ` - ${ket}` : ''}`); } };
const dekat = (a: number, b: number, tol = 1e-6) => Math.abs(a - b) <= tol;
const ruang: Ruang = { p: 8, l: 6, t: 3, lantai: 'kayu', r2: null };
const kosong = { x0: 0, p: 8, l: 6, t: 3 };
const baca = (f: string) => JSON.parse(readFileSync(`lib/data/${f}`, 'utf8')) as { model: ModelTdc[] };

console.log('\n1. Dimensi badan dari data kalkulator (specsheet)');
const epson = baca('epson-tdc.json').model, pana = baca('panasonic-tdc.json').model;
const cari = (m: ModelTdc[], n: string) => m.find(x => x.n === n);
cek('Epson: semua model punya dimensi W × H × D', epson.every(m => m.dm?.length === 3));
cek('Epson EB-PU2010B = 545 × 164 × 436 mm, tonjolan 48 mm', JSON.stringify(cari(epson, 'EB-PU2010B')?.dm) === '[545,164,436]' && cari(epson, 'EB-PU2010B')?.pr === 48);
cek('Epson seri G (data W × D × H) dibaca tinggi 144 mm', JSON.stringify(cari(epson, 'EB-G6970WU')?.dm) === '[382,144,505]');
cek('Epson EF-72 (badan tegak) tinggi 248 mm tetap', JSON.stringify(cari(epson, 'EF-72')?.dm) === '[190,248,190]');
cek('Panasonic: ≥ 280 model punya dimensi', pana.filter(m => m.dm).length >= 280);
cek('Panasonic PT-MZ882 = 561 × 190 × 437 mm', JSON.stringify(cari(pana, 'PT-MZ882')?.dm) === '[561,190,437]');
cek('Panasonic tonjolan lensa per lensa (ET-ELU20 = 275 mm)', cari(pana, 'PT-MZ882')?.l.find(l => l.n === 'ET-ELU20')?.pr === 275);

console.log('\n2. Ganti model: badan tetap di bracket, lensa pindah ke posisi asli');
const p0: Benda = { ...bendaBaru('proyektor', kosong), id: 'p', x: 4, z: 4, elev: 2.4 };
const ubah = badanDariKatalog(p0, [545, 164, 436], 48, 'Epson TDC 2.7.2 - EB-PU2010B');
cek('ukuran ikut specsheet', dekat(ubah.w!, 0.545) && dekat(ubah.h!, 0.164) && dekat(ubah.d!, 0.436) && dekat(ubah.lensaMaju!, 0.048));
const p1 = pasangBadan(p0, ubah, 3);
cek('plafon: sisi atas badan & pusat tetap', dekat(p1.elev + p1.h, p0.elev + p0.h) && p1.x === p0.x && p1.z === p0.z);
const L0 = lensaProyektor(p0), L1 = lensaProyektor(p1);
cek('titik lensa berubah sesuai badan baru', Math.hypot(L1[0] - L0[0], L1[1] - L0[1], L1[2] - L0[2]) > 0.01);
cek('ujung lensa = muka badan + tonjolan', dekat(lensaDatar(p1)[2], 0.436 / 2 + 0.048));
const meja: Benda = { ...bendaBaru('proyektor', kosong, { pasangProyektor: 'meja' }), id: 'm' };
cek('meja: dasar badan tetap di meja', pasangBadan(meja, { h: 0.2 }, 3).elev === meja.elev);
const tanpa = badanDariKatalog(p1, undefined, undefined, 'Vivitek');
cek('tanpa data (Vivitek): kembali ukuran bawaan, sumber kosong', dekat(tanpa.w!, 0.44) && tanpa.sumberBadan === undefined);
cek('spek lensa & kipas dipertahankan bila model sama', badanDariKatalog({ ...p1, ventBuang: 'kiri' }, [545, 164, 436], 30, p1.sumberBadan!).ventBuang === undefined
  && !('ventBuang' in badanDariKatalog({ ...p1, ventBuang: 'kiri' }, [545, 164, 436], 30, 'Epson TDC 2.7.2 - EB-PU2010B')));
const geser = { ...p1, lensaGeserX: -0.1, lensaTinggi: 0.05 };
cek('posisi lensa dari specsheet dipakai', dekat(lensaDatar(geser)[0], -0.1) && dekat(lensaDatar(geser)[1], 0.05));
cek('lensa dijepit di dalam lebar badan', dekat(lensaDatar({ ...p1, lensaGeserX: 5 })[0], p1.w / 2));
for (const v of [{ tilt: -20 }, { roll: 90 }, { instalasi: 'desktop' as const, tilt: 10 }]) {
  const q = { ...p1, ...v };
  cek(`titikBadan(lensaDatar) = lensaProyektor ${JSON.stringify(v)}`, lensaProyektor(q).every((x, i) => dekat(x, titikBadan(q, lensaDatar(q))[i])));
}

console.log('\n3. Gambar 2D: lensa, kipas, penggaris, filter tampilan');
const proj: Benda = { ...p1, rot: 180, ventBuang: 'kiri', ventMasuk: 'belakang' };
const layar: Benda = { ...bendaBaru('layar', kosong), id: 'l', z: 0.05 };
const r2: Ruang = { ...ruang, penggaris: [{ id: 'g1', a: [1, 0, 1], b: [3, 0, 1] }] };
const t = tampak2D('atas', r2, [proj, layar]);
cek('lensa proyektor tergambar', t.lensa.length === 1 && t.lensa[0].poligon.length >= 4);
cek('panah exhaust & intake', t.vent.length === 2 && t.vent.some(v => v.jenis === 'buang') && t.vent.some(v => v.jenis === 'masuk'));
const vb = t.vent.find(v => v.jenis === 'buang')!;
cek('Ceiling (badan terbalik): exhaust kiri badan keluar ke -x dunia, seperti lensa ikut pindah sisi', vb.b[0] < vb.a[0] - 100);
const tegak = tampak2D('atas', r2, [{ ...proj, instalasi: 'desktop' }]).vent.find(v => v.jenis === 'buang')!;
cek('Desktop (tegak): exhaust kiri (dilihat menghadap lensa) keluar ke +x dunia saat menghadap -z', tegak.b[0] > tegak.a[0] + 100);
cek('penggaris diproyeksikan 2000 mm', t.penggaris.length === 1 && dekat(t.penggaris[0].nilai, 2000, 0.5));
cek('ukuran berjenis (ruang & dinding)', t.ukur.some(u => u.jenis === 'ruang') && t.ukur.some(u => u.jenis === 'dinding'));
cek('benda tersembunyi tidak digambar', tampak2D('atas', r2, [proj, layar], b => b.id !== 'l').bentuk.every(b => b.id !== 'l'));
for (const arah of ['atas', 'depan', 'belakang', 'kiri', 'kanan'] as const) {
  const titik: [number, number, number] = [1.2, 0.7, 2.3], balik = ke3D(arah, ke2D(arah, titik), kedalamanDari(arah, titik));
  cek(`ke3D ↔ ke2D bolak-balik (${arah})`, balik.every((x, i) => dekat(x, titik[i], 1e-9)));
}
const penuh = isiTampak2D(t, 100, false, OPSI_2D_PENUH), tanpaTeks = isiTampak2D(t, 100, false, { ...OPSI_2D_PENUH, teks: false });
const tanpaRuang = isiTampak2D(t, 100, false, { ...OPSI_2D_PENUH, ruang: false });
cek('Tulisan mati = tanpa angka', penuh.includes('mm</text>') && !tanpaTeks.includes('<text'));
cek('Ukuran ruang mati = angka ruang hilang', (tanpaRuang.match(/<text/g) ?? []).length < (penuh.match(/<text/g) ?? []).length);
cek('kipas mati = tanpa panah', !isiTampak2D(t, 100, false, { ...OPSI_2D_PENUH, kipas: false }).includes('#ea580c'));

const besar = { ...proj, ventBuang: undefined, ventMasuk: undefined, throwRatio: 0.5, trMin: 0.5, trMax: 0.5 }, tDep = tampak2D('depan', r2, [besar]), kr = tDep.ruang[0];
cek('sinar dipotong di dinding & lantai: tidak keluar kotak ruang', tDep.sinar.length === 1 && tDep.sinar[0].poligon.every(([u, v]) => u >= kr.u0 - 1 && u <= kr.u1 + 1 && v >= kr.v0 - 1 && v <= kr.v1 + 1));
cek('tampak samping tidak menampilkan sinar ke dinding depan', tampak2D('kiri', r2, [besar]).sinar.length === 0 && tampak2D('kanan', r2, [besar]).sinar.length === 0);
cek('garis tinggi ruang di luar kotak ruang', tDep.ukur.filter(u => u.jenis === 'ruang' && u.a[0] === u.b[0]).every(u => u.a[0] - u.geser > kr.u1));
const tAtas = parseInt(tinggiPas(t, 182, 225)), tDepan = parseInt(tinggiPas(tampak2D('depan', r2, [proj, layar]), 182, 225));
cek('cetak: tinggi gambar ikut bentuk ruang (tampak atas lebih tinggi dari tampak depan, batas 60-225 mm)', tAtas <= 225 && tAtas > tDepan && tDepan >= 60, `${tAtas} / ${tDepan}`);
console.log(`\n${gagal ? 'GAGAL' : 'OK'}: ${lulus} lulus, ${gagal} gagal`);
if (gagal) process.exit(1);
