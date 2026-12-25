import { readFileSync } from 'node:fs';
import { kuatUdara, UDARA, volumeSinar, type V3 } from '../app/(portal)/tools-team/_components/desain3d/mesin/cahaya/volume-sinar';

let lulus = 0, gagal = 0;
const cek = (nama: string, ok: boolean) => { if (ok) lulus++; else gagal++; console.log(`${ok ? 'v' : 'X'} ${nama}`); };

const NX = 9, NY = 5, U: V3 = [0, 2, 0];
const grid = (jarakDi: (i: number, j: number) => number): (V3 | null)[] => {
  const t: (V3 | null)[] = [];
  for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) {
    const u = i / (NX - 1) - 0.5, v = j / (NY - 1) - 0.5, d: V3 = [u * 0.9, -0.2 + v * 0.6, 1], n = Math.hypot(...d), k = jarakDi(i, j);
    t.push([U[0] + (d[0] / n) * k, U[1] + (d[1] / n) * k, U[2] + (d[2] / n) * k]);
  }
  return t;
};
const kosong = volumeSinar(U, grid(() => 3), NX, NY);
const terhalang = volumeSinar(U, grid((i, j) => (i === 4 && j === 2 ? 1 : 3)), NX, NY);
const arah = (i: number, j: number): V3 => { const d: V3 = [(i / (NX - 1) - 0.5) * 0.9, -0.2 + (j / (NY - 1) - 0.5) * 0.6, 1], n = Math.hypot(...d); return [d[0] / n, d[1] / n, d[2] / n]; };
const titikDi = (i: number, j: number, k: number): V3 => { const d = arah(i, j); return [U[0] + d[0] * k, U[1] + d[1] * k, U[2] + d[2] * k]; };
const kurang = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const silang = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const titik3 = (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const tertutup = (pos: number[], X: V3) => {
  for (let s = 0; s < pos.length; s += 9) {
    const A: V3 = [pos[s], pos[s + 1], pos[s + 2]], B: V3 = [pos[s + 3], pos[s + 4], pos[s + 5]], C: V3 = [pos[s + 6], pos[s + 7], pos[s + 8]];
    const n = silang(kurang(B, A), kurang(C, A)), L = Math.hypot(...n);
    if (L < 1e-9 || Math.abs(titik3(n, kurang(X, A))) / L > 1e-4) continue;
    const s1 = titik3(silang(kurang(B, A), kurang(X, A)), n), s2 = titik3(silang(kurang(C, B), kurang(X, B)), n), s3 = titik3(silang(kurang(A, C), kurang(X, C)), n);
    if (s1 >= -1e-9 && s2 >= -1e-9 && s3 >= -1e-9) return true;
  }
  return false;
};

console.log('1. Sinar di udara mengikuti grid tembakan');
cek(`tanpa penghalang: segitiga = sisi grid (${kosong.pos.length / 9})`, kosong.pos.length / 9 === NX * (NY - 1) + NY * (NX - 1));
cek('alfa paling terang di lensa, memudar ke dinding tetapi tidak hilang', (() => {
  const a = kosong.warna.filter((_, s) => s % 4 === 3), maks = Math.max(...a), min = Math.min(...a.filter(x => x > 0));
  return maks > min * 3 && min > 0;
})());
console.log('\n2. Benda / proyektor lain di tengah sinar meninggalkan lorong bayangan');
cek('sinar tengah berhenti di penghalang 1 m: udara di belakangnya gelap, tanpa penghalang terang',
  tertutup(kosong.pos, titikDi(4, 2, 2.5)) && !tertutup(terhalang.pos, titikDi(4, 2, 2.5)) && !tertutup(terhalang.pos, titikDi(4, 2, 1.8)) && tertutup(terhalang.pos, titikDi(4, 2, 0.6)));
cek('tepi lorong bayangan memudar (alfa 0 di sisi yang terhalang)', terhalang.warna.some((a, s) => s % 4 === 3 && a === 0));
cek('sinar di luar penghalang tetap sampai dinding', tertutup(terhalang.pos, titikDi(1, 2, 2.9)) && tertutup(terhalang.pos, titikDi(7, 1, 2.9)));

console.log('\n3. Kekuatan tidak diredam jumlah proyektor');
const a0 = Math.max(...kosong.warna.filter((_, s) => s % 4 === 3));
const halus = volumeSinar(U, (() => { const N2 = 17, M2 = 9, t: (V3 | null)[] = []; for (let j = 0; j < M2; j++) for (let i = 0; i < N2; i++) t.push([i / 10 - 0.8, 1, 3]); return t; })(), 17, 9);
const a1 = Math.max(...halus.warna.filter((_, s) => s % 4 === 3));
cek(`jumlah alfa per arah sama walau grid lebih rapat (${(a0 * NY).toFixed(2)} vs ${(a1 * 9).toFixed(2)})`, Math.abs(a0 * NY - a1 * 9) < 1e-9 && Math.abs(a0 * NY - UDARA.kuat) < 1e-9);
cek('lumen besar sedikit lebih terang, dibatasi 0,7–1,3', kuatUdara(2000) === 0.7 || (kuatUdara(2000) >= 0.7 && kuatUdara(9000) <= 1.3 && kuatUdara(6000) > kuatUdara(3000)));
const sinar = readFileSync('app/(portal)/tools-team/_components/desain3d/mesin/cahaya/sinar.ts', 'utf8');
cek('mode Sinar nyata tidak memakai redam jumlah proyektor & proyektor mati tanpa sinar', /if \(nyata && p\.konten !== 'mati'\)/.test(sinar) && !/CAHAYA_UDARA\.lensa \* redam/.test(sinar));
cek('sinar nyata ikut masker layar (bidang mapping)', /!mask \|\| dalamMask\(gu\(s % NX\), gv\(Math\.floor\(s \/ NX\)\)\)/.test(sinar));

console.log(`\n${lulus} lulus, ${gagal} gagal`);
if (gagal) process.exit(1);
