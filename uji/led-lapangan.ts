import { readFileSync } from 'node:fs';
import { biayaEnergi, hitungLengkung, kepadatanPiksel, sudutStandarTerdekat, sudutUntukRadius } from '../lib/av/led/lapangan';
import { svgPanggung } from '../app/(portal)/tools-team/_components/led/panggung/svg-panggung';
import { susunPanggung } from '../app/(portal)/tools-team/_components/led/panggung/geometri';

let lulus = 0, gagal = 0;
function cek(nama: string, syarat: boolean, info = '') {
  if (syarat) { lulus++; console.log(`  ok   ${nama}`); } else { gagal++; console.log(`  GAGAL ${nama} ${info}`); }
}
const dekat = (a: number, b: number, t = 1e-3) => Math.abs(a - b) < t;

console.log('\n1. LED lengkung');
const datar = hitungLengkung(8, 0.5, 0);
cek('sudut 0 = datar: tali = permukaan, kedalaman 0', datar.taliM === 4 && datar.kedalamanM === 0 && !Number.isFinite(datar.radiusM));
const L = hitungLengkung(12, 0.5, 5);
cek('sudut total = kolom × sudut', L.sudutTotal === 60);
cek('radius = w / (2 sin(θ/2))', dekat(L.radiusM, 0.5 / (2 * Math.sin((2.5 * Math.PI) / 180))), String(L.radiusM));
cek('tali < permukaan, kedalaman > 0', L.taliM < L.permukaanM && L.kedalamanM > 0);
cek('60° → tali = radius (segitiga sama sisi)', dekat(L.taliM, L.radiusM));
const setengah = hitungLengkung(36, 0.5, 5);
cek('180° → kedalaman = radius, tali = diameter', dekat(setengah.kedalamanM, setengah.radiusM) && dekat(setengah.taliM, 2 * setengah.radiusM));
const penuh = hitungLengkung(72, 0.5, 5);
cek('360° → silinder penuh ditandai', penuh.penuh && dekat(penuh.kedalamanM, 2 * penuh.radiusM) && penuh.taliM === 0);
const s = sudutUntukRadius(0.5, L.radiusM);
cek('radius → sudut (kebalikan)', s !== null && dekat(s, 5));
cek('radius < setengah lebar unit = tidak mungkin', sudutUntukRadius(0.5, 0.2) === null);
cek('sudut standar terdekat', sudutStandarTerdekat(6.1) === 5 && sudutStandarTerdekat(8.9) === 10);

console.log('\n2. Biaya energi');
const E = biayaEnergi({ dayaRataW: 2000, jamPerHari: 10, hariPerBulan: 30, tarifPerKWh: 1500 });
cek('kWh = W × jam / 1000', E.kWhHari === 20 && E.kWhBulan === 600 && E.kWhTahun === 7200);
cek('biaya = kWh × tarif', E.biayaBulan === 900_000 && E.biayaTahun === 10_800_000);
cek('jam dijepit 0-24', biayaEnergi({ dayaRataW: 1000, jamPerHari: 30, hariPerBulan: 1, tarifPerKWh: 1 }).kWhHari === 24);

console.log('\n3. Kepadatan piksel');
const P = kepadatanPiksel(4.16, 1664, 1664 * 896, 4.16 * 2.24);
cek('pitch efektif = lebar / resolusi', dekat(P.pitchMm, 2.5));
cek('px/m² = 1 / pitch²', dekat(P.pxPerM2, 1e6 / 6.25, 1));
cek('jarak retina ≈ 3,44 m per mm pitch', dekat(P.jarakRetinaM, 2.5 * 3.4377, 0.01), String(P.jarakRetinaM));

console.log('\n4. Visual Calculator LED di ekspor');
const p = susunPanggung([{ nama: 'Screen 1', lebar: 4.16, tinggi: 2.24, kolom: 13, baris: 14 }], { lebar: 6, tinggi: 3.24, elevasi: 0.9 } as never);
const svg = svgPanggung(p, { penggaris: true, satuan: 'm', konten: 'contoh', orang: true }, '186 inci', false,
  [{ x: 500, y: 40, nilai: '4,16 m', sub: '13 kolom' }, { x: 900, y: 200, nilai: '2,24 m', sub: '14 baris' }]);
cek('SVG berdiri sendiri (xmlns, viewBox)', svg.startsWith('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 '));
cek('dinding, layar bergradasi, orang & label ukur ikut', svg.includes('url(#pg-dinding)') && svg.includes('url(#pg-dasar)') && svg.includes('*Orang 170 cm') && svg.includes('Dinding 6 m'));
cek('label kolom / baris ikut tergambar', svg.includes('13 kolom') && svg.includes('14 baris'));
cek('kisi cabinet: 12 + 13 garis', (svg.match(/<line /g) ?? []).length >= 25);
const ekspor = readFileSync('app/(portal)/tools-team/_components/led/useEksporLED.ts', 'utf8').replace(/\r\n/g, '\n');
const urut = ['visualLayar()', "judul: 'Data & hardware'", 'Screen connection · ringkasan', '...seksiCetakKoneksiMulti(layarKoneksi, pisahKartu),\n      ],'];
cek('lembar LED: visual lalu Screen Connection', urut.every(x => ekspor.includes(x)) && ekspor.indexOf(urut[0]) < ekspor.indexOf(urut[2]));

console.log(`\n${lulus} lulus, ${gagal} gagal`);
if (gagal) process.exit(1);
