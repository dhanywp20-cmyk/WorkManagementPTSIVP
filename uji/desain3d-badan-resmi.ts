import { readFileSync } from 'node:fs';
import {
  BADAN_RESMI, badanDariKatalog, badanResmi, type Benda, bendaBaru, daftarRuang, fisikResmi, isiDariPustaka, keDunia, lensaProyektor, templateRuang, titikVent,
} from '../app/(portal)/tools-team/_components/desain3d/inti';
import { type EntriPustaka, periksaEntri } from '../lib/pustaka/inti';

let lulus = 0, gagal = 0;
const cek = (nama: string, syarat: boolean) => { if (syarat) { lulus++; console.log(`  ok   ${nama}`); } else { gagal++; console.log(`  GAGAL ${nama}`); } };

const k = daftarRuang({ p: 6, l: 6, t: 3, lantai: 'polos', r2: null } as never)[0];
const kananBelakang = (b: Benda): [number, number] => { const r = (b.rot * Math.PI) / 180; return [-Math.cos(r), Math.sin(r)]; };
const majuArah = (b: Benda): [number, number] => { const r = (b.rot * Math.PI) / 180; return [Math.sin(r), Math.cos(r)]; };
const sisi = (b: Benda, t: number[], arah: [number, number]) => (t[0] - b.x) * arah[0] + (t[2] - b.z) * arah[1];
const lensaKanan = (b: Benda) => sisi(b, keDunia(b, lensaProyektor(b)), kananBelakang(b));
const proyektor = (model: string, x: Partial<Benda> = {}): Benda => {
  const r = badanResmi(model)!;
  return { ...bendaBaru('proyektor', k, { pasangProyektor: 'meja', instalasi: 'desktop' }), x: 3, z: 3, elev: 0.75, ...fisikResmi(r), ...x };
};

console.log('\nPustaka brosur: data fisik proyektor per model (bukan satu nilai untuk semua)');
const mentah = JSON.parse(readFileSync('lib/data/badan-proyektor.json', 'utf8')).model as unknown[];
cek('semua entri pustaka sah (dimensi, lensa di dalam badan, sisi vent, sumber ≤ 80 huruf)', BADAN_RESMI.length === mentah.length && mentah.length > 0);
const nama = BADAN_RESMI.flatMap(r => r.model);
cek('tiap model hanya di satu entri', new Set(nama).size === nama.length);
cek('cari model dari teks sumber katalog / template', badanResmi('Panasonic TDC 3.1 - PT-VMZ7ST')?.lensa[0] === -88 && badanResmi('PT-VMZ6ST') === badanResmi('PT-VMZ7ST'));
cek('akhiran model dibedakan (PT-MZ882L ≠ PT-VMZ7STX)', !!badanResmi('PT-MZ882L') && !badanResmi('PT-VMZ7STX') && !badanResmi('Epson EB-PU2010B'));

console.log('\nPT-VMZ7ST - gambar dimensi: sumbu lensa 119 mm dari tepi kiri (dilihat dari depan) badan 414 mm');
const v = proyektor('PT-VMZ7ST');
cek('dimensi 414 × 120 × 424 mm, tinggi sumbu lensa 64 mm, lensa rata muka badan', v.w === 0.414 && v.h === 0.12 && v.d === 0.424 && v.lensaTinggi === 0.064 && v.lensaMaju === 0);
for (const rot of [0, 90, 180, 270]) cek(`desktop, pan ${rot}°: lensa di KANAN proyektor dilihat dari belakang (88 mm)`, Math.abs(lensaKanan({ ...v, rot }) - 0.088) < 0.001);
cek('ceiling (terbalik): lensa pindah ke KIRI dilihat dari belakang', lensaKanan({ ...v, instalasi: 'ceiling', pasangProyektor: 'plafon', elev: 2.5 }) < -0.08);
const masuk = titikVent(v, v.ventMasuk!, 0.2).pusat, buang = titikVent(v, v.ventBuang!, 0.2).pusat;
cek('intake (filter) di sisi lensa, exhaust di sisi seberang - sesuai manual hal. 29', sisi(v, masuk, kananBelakang(v)) > 0.15 && sisi(v, buang, kananBelakang(v)) < -0.15);

console.log('\nPT-MZ882 Series - lensa di tengah, intake depan, exhaust belakang');
const m = proyektor('PT-MZ882', { rot: 37 });
cek('sumbu lensa di tengah lebar badan (281 mm dari tepi, badan 561 mm)', Math.abs(lensaKanan(m)) < 0.001 && m.lensaTinggi === 0.087);
cek('intake di depan, exhaust di belakang - sesuai manual hal. 30-31',
  sisi(m, titikVent(m, m.ventMasuk!, 0.2).pusat, majuArah(m)) > 0.2 && sisi(m, titikVent(m, m.ventBuang!, 0.2).pusat, majuArah(m)) < -0.2);

console.log('\nVivitek DH2360Z-ST (manual D2000Z) - lensa di KANAN dilihat dari depan, kebalikan Panasonic');
const vv = proyektor('DH2360Z-ST');
cek('badan 354 × 124 × 294 mm, sumbu lensa +89,5 mm dari tengah, tinggi 71 mm', vv.w === 0.354 && vv.d === 0.294 && vv.lensaGeserX === 0.0895 && vv.lensaTinggi === 0.071);
cek('desktop: lensa di KIRI dilihat dari belakang; ceiling: pindah ke KANAN', Math.abs(lensaKanan(vv) + 0.0895) < 0.001 && lensaKanan({ ...vv, instalasi: 'ceiling', pasangProyektor: 'plafon', elev: 2.5 }) > 0.08);
cek('airflow in di sisi lensa, airflow out di sisi seberang - manual hal. 10',
  sisi(vv, titikVent(vv, vv.ventMasuk!, 0.2).pusat, kananBelakang(vv)) < -0.15 && sisi(vv, titikVent(vv, vv.ventBuang!, 0.2).pusat, kananBelakang(vv)) > 0.15);
cek('DH2361Z-ST & DW2350Z-ST satu badan; model standar DH2660Z tidak ikut', badanResmi('Vivitek DW2350Z-ST') === badanResmi('DH2360Z-ST') && !badanResmi('DH2660Z'));
for (const [n, x, y] of [['PT-VMZ61', -0.0955, 0.064], ['PT-TMZ400', -0.0575, 0.048]] as const) {
  const p = proyektor(n);
  cek(`${n}: lensa ${Math.abs(x * 1000)} mm kiri dilihat dari depan (kanan dari belakang), tinggi ${y * 1000} mm`, Math.abs(lensaKanan(p) + x) < 0.001 && p.lensaTinggi === y && p.ventMasuk === 'kiri');
}

console.log('\nPilih model di katalog: data brosur menang, isian manual tetap');
const p0 = bendaBaru('proyektor', k, { pasangProyektor: 'plafon' });
const a = badanDariKatalog(p0, [416, 122, 426], undefined, 'Panasonic TDC 3 - PT-VMZ7ST', 'PT-VMZ7ST');
cek('model di pustaka brosur: dimensi & lensa dari gambar dimensi, bukan TDC', a.w === 0.414 && a.lensaGeserX === -0.088 && a.ventMasuk === 'kiri' && a.ventBuang === 'kanan');
const ulang = badanDariKatalog({ ...p0, ...a, lensaGeserX: -0.05 } as Benda, [416, 122, 426], undefined, 'Panasonic TDC 3 - PT-VMZ7ST', 'PT-VMZ7ST');
cek('ganti lensa di model yang sama: isian manual tidak ditimpa', !('lensaGeserX' in ulang));
const viv = badanDariKatalog(p0, undefined, undefined, 'Vivitek Projection Simulator - DH2360Z-ST', 'DH2360Z-ST');
cek('Vivitek dari katalog simulator: badan & vent dari manual', viv.w === 0.354 && viv.lensaGeserX === 0.0895 && viv.ventMasuk === 'kanan' && viv.ventBuang === 'kiri');
const lain = badanDariKatalog(p0, [400, 150, 300], 10, 'Vivitek 2 - DU0000', 'DU0000');
cek('model belum di pustaka: dimensi katalog, lensa & vent kosong (diisi manual)', lain.w === 0.4 && lain.lensaGeserX === undefined && lain.ventMasuk === undefined);

console.log('\nTemplate simulator memakai badan asli');
const o4 = templateRuang('simulator', 3).benda.filter(b => b.jenis === 'proyektor');
cek('Opsi 4: 4 × PT-VMZ7ST berbadan asli, lensa kiri dilihat dari depan, intake kiri / exhaust kanan',
  o4.length === 4 && o4.every(p => p.w === 0.414 && p.lensaGeserX === -0.088 && p.ventMasuk === 'kiri' && p.ventBuang === 'kanan'));
const o3 = templateRuang('simulator', 2).benda.filter(b => b.jenis === 'proyektor');
cek('Opsi 3: PT-MZ882 + ET-ELW22 berbadan asli, tonjolan lensa 37 mm (TDC)', o3.length === 4 && o3.every(p => p.w === 0.561 && p.h === 0.19 && p.lensaMaju === 0.037));

console.log('\nPustaka › Proyektor: model di luar daftar diisi manual');
const data = { lumen: 5000, throwMin: 1.2, throwMaks: 1.9, lebarBadan: 400, tinggiBadan: 150, dalamBadan: 320, lensaX: 95, lensaY: 70, lensaMaju: 20, intake: 'kanan', exhaust: 'belakang' };
const sahEntri = periksaEntri('proyektor', 'Contoh merek lain', data);
cek('isian badan fisik diterima', sahEntri.ok);
cek('lensa di luar badan ditolak', !periksaEntri('proyektor', 'x', { ...data, lensaX: 260 }).ok && !periksaEntri('proyektor', 'x', { ...data, lensaY: 200 }).ok);
cek('sisi vent harus dari daftar', !periksaEntri('proyektor', 'x', { ...data, intake: 'samping' }).ok);
const e: EntriPustaka = { id: '1', jenis: 'proyektor', nama: 'Contoh merek lain', data: sahEntri.ok ? sahEntri.data : {} };
const q = { ...p0, ...isiDariPustaka(p0, e) } as Benda;
cek('dipakai di Desain 3D: badan 400 × 150 × 320, lensa +95 mm, vent kanan / belakang',
  q.w === 0.4 && q.h === 0.15 && q.d === 0.32 && q.lensaGeserX === 0.095 && q.lensaTinggi === 0.07 && q.ventMasuk === 'kanan' && q.ventBuang === 'belakang' && q.sumberBadan === 'Pustaka - Contoh merek lain');
cek('lensa + kanan dilihat dari depan = KIRI dilihat dari belakang (beda dari PT-VMZ7ST)', lensaKanan({ ...q, pasangProyektor: 'meja', instalasi: 'desktop', x: 3, z: 3 }) < -0.09);

console.log(`\n${lulus} lulus, ${gagal} gagal`);
if (gagal) process.exit(1);
