import { readFileSync } from 'fs';
import * as THREE from 'three';
import { aturTampakPlafon, bangunPlafon } from '../app/(portal)/tools-team/_components/desain3d/bangun/plafon';
import {
  bendaBaru, bidangTanpaBukaan, bukaanPlafon, gabungBukaan, garisModul, letakDiPlafon, letakModul, modulPlafon, potongRuas,
  type Benda, type ModelPlafon, type Persegi, type Ruang,
} from '../app/(portal)/tools-team/_components/desain3d/inti';

let lulus = 0, gagal = 0;
const cek = (n: string, s: boolean, ket = '') => { if (s) { lulus++; console.log(`  ok   ${n}`); } else { gagal++; console.log(`  GAGAL ${n}${ket ? ` - ${ket}` : ''}`); } };
const dekat = (a: number, b: number, e = 1e-6) => Math.abs(a - b) < e;
const D3 = 'app/(portal)/tools-team/_components/desain3d/';

const ruang = (modelPlafon?: ModelPlafon, r2: Ruang['r2'] = null): Ruang => ({ p: 8, l: 6, t: 3, lantai: 'kayu', r2, modelPlafon });
const proyektor = (atur: Partial<Benda>) => ({ ...bendaBaru('proyektor', { x0: 0, p: 8, l: 6, t: 3 }), w: 0.4, d: 0.3, h: 0.15, rot: 0, ...atur }) as Benda;
const tanam = (atur: Partial<Benda>, t = 3) => proyektor({ elev: t - 0.06, ...atur });
const luas = (d: Persegi[]) => d.reduce((s, p) => s + (p.x1 - p.x0) * (p.z1 - p.z0), 0);

console.log('\n1. Garis modul rangka: sisa dibagi rata ke kedua tepi');
{
  const g8 = garisModul(8, 0.6), g6 = garisModul(6, 0.6);
  cek('8 m / 60 cm: 13 garis, tepi 40 cm di kedua sisi', g8.length === 13 && dekat(g8[0], 0.4) && dekat(g8[12], 7.6), JSON.stringify(g8));
  cek('8 m / 60 cm: jarak antar garis 60 cm', g8.every((v, i) => i === 0 || dekat(v - g8[i - 1], 0.6)));
  cek('6 m / 60 cm pas: 9 garis, modul tepi utuh 60 cm', g6.length === 9 && dekat(g6[0], 0.6) && dekat(g6[8], 5.4), JSON.stringify(g6));
  cek('ruang lebih kecil dari modul: tanpa garis', garisModul(0.5, 0.6).length === 0);
  cek('open cell 15 cm di 3 m: 19 garis', garisModul(3, 0.15).length === 19);
}

console.log('\n2. Letak titik di modul');
{
  const a = letakModul(4.3, 8, 0.6);
  cek('x 4,3 m: modul ke-8 dari 14, 30 cm ke rangka', a.ke === 8 && a.jumlah === 14 && dekat(a.a, 4.0) && dekat(a.b, 4.6) && dekat(a.keRangka ?? -1, 0.3), JSON.stringify(a));
  const b = letakModul(0.2, 8, 0.6);
  cek('modul tepi: jarak hanya ke rangka (dinding tidak dihitung)', b.ke === 1 && dekat(b.keRangka ?? -1, 0.2), JSON.stringify(b));
  cek('titik tepat di rangka: 0 cm', dekat(letakModul(4.0, 8, 0.6).keRangka ?? -1, 0));
}

console.log('\n3. Potong rangka di bukaan & gabung bukaan');
{
  const r = potongRuas(0, 8, [[1, 2], [5, 6]]);
  cek('rangka terpotong jadi 3 ruas', JSON.stringify(r) === JSON.stringify([[0, 1], [2, 5], [6, 8]]), JSON.stringify(r));
  cek('ruas sisa < 5 mm dibuang', JSON.stringify(potongRuas(0, 8, [[-1, 0.003]])) === JSON.stringify([[0.003, 8]]));
  cek('bukaan di luar ruas tidak memotong', potongRuas(0, 8, [[9, 10]]).length === 1);
  const g = gabungBukaan([{ x0: 0, x1: 1, z0: 0, z1: 1 }, { x0: 2, x1: 3, z0: 0, z1: 1 }, { x0: 0.5, x1: 2.5, z0: 0.5, z1: 1.5 }, { x0: 5, x1: 6, z0: 5, z1: 6 }]);
  cek('bukaan bertumpuk berantai digabung, yang terpisah tetap', g.length === 2 && g.some(p => p.x0 === 0 && p.x1 === 3 && p.z1 === 1.5), JSON.stringify(g));
  cek('bukaan bersentuhan (< 1 cm) digabung', gabungBukaan([{ x0: 0, x1: 1, z0: 0, z1: 1 }, { x0: 1.005, x1: 2, z0: 0, z1: 1 }]).length === 1);
}

console.log('\n4. Bidang plafon tanpa bukaan');
{
  const kamar = { x0: 0, x1: 8, z0: 0, z1: 6 }, lubang = [{ x0: 3, x1: 4, z0: 2, z1: 3 }, { x0: 6, x1: 7.5, z0: 4, z1: 5 }];
  const b = bidangTanpaBukaan(kamar, lubang);
  cek('luas bidang = luas ruang - luas bukaan', dekat(luas(b), 48 - luas(lubang)), String(luas(b)));
  cek('tidak ada bidang yang menutup bukaan', !b.some(p => lubang.some(h => p.x0 < h.x1 && h.x0 < p.x1 && p.z0 < h.z1 && h.z0 < p.z1)));
  cek('tanpa bukaan: satu bidang utuh', bidangTanpaBukaan(kamar, []).length === 1);
}

console.log('\n5. Bukaan plafon hanya untuk proyektor yang badannya masuk plafon');
{
  const r = ruang({ jenis: 'grid' });
  const masuk = tanam({ x: 4.3, z: 3.3 }), gantung = proyektor({ x: 2, z: 2, elev: 2.4 });
  const h = bukaanPlafon([masuk, gantung], r);
  cek('satu bukaan di ruang 1', h.length === 1 && h[0].length === 1);
  cek('ukuran bukaan = badan + celah 3 cm tiap sisi', dekat(h[0][0].x1 - h[0][0].x0, 0.46) && dekat(h[0][0].z1 - h[0][0].z0, 0.36), JSON.stringify(h[0][0]));
  cek('tanpa model plafon: tidak ada bukaan', bukaanPlafon([masuk], ruang()).every(d => d.length === 0));
  const putar = bukaanPlafon([tanam({ x: 4.3, z: 3.3, rot: 90 })], r)[0][0];
  cek('proyektor diputar 90°: bukaan ikut berputar', dekat(putar.x1 - putar.x0, 0.36) && dekat(putar.z1 - putar.z0, 0.46), JSON.stringify(putar));
  const dua = ruang({ jenis: 'polos' }, { aktif: true, p: 4, l: 6, t: 2.7, lantai: 'kayu', pintu: true });
  const h2 = bukaanPlafon([tanam({ x: 10, z: 3 }, 2.7)], dua);
  cek('ruang sambung memakai tinggi plafonnya sendiri', h2.length === 2 && h2[0].length === 0 && h2[1].length === 1);
}

console.log('\n6. Info letak proyektor di plafon');
{
  const r = ruang({ jenis: 'grid' });
  const a = letakDiPlafon(tanam({ x: 4.3, z: 3.3 }), r);
  cek('tengah modul: bukaan muat dalam satu modul', !!a?.tembus && !!a.grid?.muat && a.grid.x.ke === 8 && a.grid.z.ke === 6 && a.grid.z.jumlah === 10, JSON.stringify(a?.grid));
  const b = letakDiPlafon(tanam({ x: 4.0, z: 3.3 }), r);
  cek('di atas rangka: tidak muat, saran pusat modul 4,3 m', b?.grid?.muat === false && dekat(b.grid.tengah.x, 4.3) && dekat(b.grid.tengah.z, 3.3), JSON.stringify(b?.grid));
  cek('badan > modul: tidak muat walau di tengah', letakDiPlafon(tanam({ x: 4.3, z: 3.3, w: 0.7 }), r)?.grid?.muat === false);
  const c = letakDiPlafon(proyektor({ x: 4.3, z: 3.3, elev: 2.4 }), r);
  cek('proyektor gantung: tidak tembus', c?.tembus === false && dekat(c.t, 3));
  cek('plafon polos & open cell: tanpa info modul', letakDiPlafon(tanam({ x: 4.3 }), ruang({ jenis: 'polos' }))?.grid === null && letakDiPlafon(tanam({ x: 4.3 }), ruang({ jenis: 'cell' }))?.grid === null);
  cek('tanpa model plafon: null', letakDiPlafon(tanam({ x: 4.3 }), ruang()) === null);
}

console.log('\n7. Ukuran modul');
{
  cek('kotak-kotak bawaan 60 × 60', JSON.stringify(modulPlafon({ jenis: 'grid' })) === JSON.stringify({ mx: 0.6, mz: 0.6 }));
  cek('kotak-kotak 120 × 60', JSON.stringify(modulPlafon({ jenis: 'grid', mx: 1.2 })) === JSON.stringify({ mx: 1.2, mz: 0.6 }));
  cek('open cell bawaan 15 × 15', JSON.stringify(modulPlafon({ jenis: 'cell' })) === JSON.stringify({ mx: 0.15, mz: 0.15 }));
  cek('ukuran tidak wajar kembali ke bawaan', modulPlafon({ jenis: 'grid', mx: 0.01 })?.mx === 0.6);
  cek('polos tanpa modul', modulPlafon({ jenis: 'polos' }) === null);
}

console.log('\n8. Bangun plafon 3D');
{
  const grup = new THREE.Group(), r = ruang({ jenis: 'grid' });
  bangunPlafon(THREE, grup, r, [tanam({ x: 4.3, z: 3.3 })]);
  const g = grup.children[0] as THREE.Group, bidang = g.children.filter(o => (o as THREE.Mesh).geometry?.type === 'PlaneGeometry') as THREE.Mesh[];
  const luasBidang = bidang.reduce((s, m) => s + (m.geometry as THREE.PlaneGeometry).parameters.width * (m.geometry as THREE.PlaneGeometry).parameters.height, 0);
  cek('satu grup per ruang dengan tinggi plafon', grup.children.length === 1 && g.userData.t === 3);
  cek('bidang plafon berlubang seukuran bukaan', dekat(luasBidang, 48 - 0.46 * 0.36), String(luasBidang));
  cek('bidang menghadap ke bawah', bidang.every(m => dekat(m.rotation.x, Math.PI / 2)));
  cek('rangka T dibuat instanced', g.children.some(o => (o as THREE.InstancedMesh).isInstancedMesh));
  bangunPlafon(THREE, grup, ruang(), []);
  cek('model plafon dihapus: grup kosong', grup.children.length === 0);
  bangunPlafon(THREE, grup, ruang({ jenis: 'cell' }), []);
  cek('open cell: tanpa bidang, ada ruang gelap di atas kisi', !(grup.children[0] as THREE.Group).children.some(o => (o as THREE.Mesh).geometry?.type === 'PlaneGeometry'));
  const kamera = new THREE.PerspectiveCamera();
  kamera.position.y = 6; aturTampakPlafon(grup, kamera);
  const atas = grup.children[0].visible;
  kamera.position.y = 1.6; aturTampakPlafon(grup, kamera);
  cek('plafon disembunyikan saat kamera di atas, tampak dari dalam ruang', atas === false && grup.children[0].visible === true);
}

console.log('\n9. Kabel ke mesin & panel');
{
  const mesin = readFileSync(`${D3}mesin/useMesin.ts`, 'utf8'), adegan = readFileSync(`${D3}mesin/useAdegan.ts`, 'utf8');
  const kamera = readFileSync(`${D3}mesin/useKamera.ts`, 'utf8'), panel = readFileSync(`${D3}panel/PanelRuang.tsx`, 'utf8');
  const posisi = readFileSync(`${D3}panel/benda/PosisiProyektor.tsx`, 'utf8'), plafon = readFileSync(`${D3}panel/benda/PlafonProyektor.tsx`, 'utf8');
  cek('tampak plafon diatur tiap render dari posisi kamera', mesin.includes('scene.onBeforeRender') && mesin.includes('aturTampakPlafon(grupPlafon'));
  cek('plafon di grup terpisah (tidak ikut raycast sinar)', /scene\.add\([^)]*grupPlafon\)/.test(mesin) && !mesin.includes('grupRuang.add(grupPlafon'));
  cek('plafon dibangun ulang saat bukaan berubah', adegan.includes('bangunPlafon(m.THREE, m.grupPlafon, ruang, benda)') && adegan.includes('kunciPlafon'));
  cek('kamera "lihat dari bawah" membuka sudut orbit lalu dikembalikan', kamera.includes('lihatPlafon') && kamera.includes('Math.PI - 0.08') && kamera.includes('orbitBiasa'));
  cek('pilihan model plafon di panel ruang', panel.includes('Model plafon') && panel.includes("'Kotak-kotak'") && panel.includes('Lihat dari bawah'));
  cek('panel proyektor menampilkan info plafon', posisi.includes('<PlafonProyektor') && plafon.includes('Tanam di plafon') && plafon.includes('Pusatkan di modul'));
}

console.log(`\n${gagal ? 'GAGAL' : 'OK'}: ${lulus} lulus, ${gagal} gagal`);
if (gagal) process.exit(1);
