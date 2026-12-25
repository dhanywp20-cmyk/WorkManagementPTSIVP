import { readFileSync } from 'fs';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { lingkunganSimetris } from '../app/(portal)/tools-team/_components/desain3d/mesin/lingkungan';

let lulus = 0, gagal = 0;
const cek = (n: string, s: boolean, ket = '') => { if (s) { lulus++; console.log(`  ok   ${n}`); } else { gagal++; console.log(`  GAGAL ${n}${ket ? ` - ${ket}` : ''}`); } };
const D3 = 'app/(portal)/tools-team/_components/desain3d/';

type Panel = { x: number; y: number; z: number; terang: number; luas: number };
const panelDari = (s: THREE.Scene): Panel[] => s.children
  .filter((o): o is THREE.Mesh<THREE.BufferGeometry, THREE.MeshBasicMaterial> => (o as THREE.Mesh).isMesh && ((o as THREE.Mesh).material as THREE.Material & { isMeshBasicMaterial?: boolean }).isMeshBasicMaterial === true)
  .map(o => ({ x: o.position.x, y: o.position.y, z: o.position.z, terang: o.material.color.r, luas: o.scale.x * o.scale.y + o.scale.y * o.scale.z + o.scale.x * o.scale.z }));
const daya = (p: Panel[]) => p.reduce((a, x) => a + x.terang * x.luas, 0);

console.log('\n1. Lampu ruang dari atas (seperti lampu plafon), tidak menyinari satu dinding saja');
{
  const src = readFileSync(`${D3}mesin/cahaya/matahari.ts`, 'utf8');
  cek('arah lampu ruang tegak lurus ke bawah', /const ARAH: \[number, number, number\] = \[0, 1, 0\];/.test(src));
  cek('kamera bayangan tidak segaris dengan arah lampu (tidak degenerate)', /atas = new THREE\.Vector3\(0, 0, -1\)/.test(src) && /k\.up\.copy\(atas\)/.test(src) && /lookAt\(L\.position, pusat, atas\)/.test(src));
}

console.log('\n2. Pantulan lingkungan simetris: dinding berhadapan menerima cahaya sama');
{
  const asli = new RoomEnvironment(), sim = lingkunganSimetris(THREE, asli);
  const pa = panelDari(asli), ps = panelDari(sim);
  const ada = (x: number, y: number, z: number, t: number) => ps.some(p => Math.abs(p.x - x) < 1e-6 && Math.abs(p.y - y) < 1e-6 && Math.abs(p.z - z) < 1e-6 && Math.abs(p.terang - t) < 1e-6);
  cek('setiap panel lampu punya kembaran di sisi x & z seberang', ps.every(p => ada(-p.x, p.y, p.z, p.terang) && ada(p.x, p.y, -p.z, p.terang)));
  cek('total cahaya panel sama dengan aslinya', Math.abs(daya(ps) - daya(pa)) / daya(pa) < 1e-9, `${daya(ps)} vs ${daya(pa)}`);
  const lampu = (s: THREE.Scene) => s.children.filter((o): o is THREE.PointLight => (o as THREE.PointLight).isPointLight);
  cek('lampu titik tetap satu, di tengah, intensitas sama', lampu(sim).length === 1 && lampu(sim)[0].position.x === 0 && lampu(sim)[0].position.z === 0 && lampu(sim)[0].intensity === lampu(asli)[0].intensity);
  const cangkang = sim.children.find(o => (o as THREE.Mesh).isMesh && ((o as THREE.Mesh).material as THREE.Material).side === THREE.BackSide)!;
  const muat = ps.every(p => Math.abs(p.x) < cangkang.scale.x / 2 && Math.abs(p.z) < cangkang.scale.z / 2);
  cek('ruang pantul di tengah & memuat semua panel (tidak ada lampu tertutup dinding)', cangkang.position.x === 0 && cangkang.position.z === 0 && muat);
  cek('kotak perabot pantulan tidak digandakan', sim.children.filter(o => (o as THREE.Mesh).isMesh && ((o as THREE.Mesh).material as THREE.Material & { isMeshStandardMaterial?: boolean }).isMeshStandardMaterial && ((o as THREE.Mesh).material as THREE.Material).side !== THREE.BackSide).length === 0);
  const src = readFileSync(`${D3}mesin/useMesin.ts`, 'utf8');
  cek('adegan memakai pantulan simetris', /pmrem\.fromScene\(pantul, 0\.04\)/.test(src) && /lingkunganSimetris\(THREE, ruangPantul\)/.test(src));
}

console.log('\n3. Label produk & tulisan kanvas tidak saling meniadakan');
{
  const src = readFileSync(`${D3}panel/alat/MenuKanvas.tsx`, 'utf8');
  cek('Tulisan di kanvas di urutan pertama (sakelar induk)', src.indexOf("l: 'Tulisan di kanvas'") < src.indexOf("l: 'Ukuran'"));
  cek('label produk, keterangan sinar & blending tampil mati bila tulisan disembunyikan, dan menyalakannya ikut menyalakan tulisan',
    /v: v && !sembunyiTeks, s: ikutTulisan\(s\)/.test(src) && /if \(v && sembunyiTeks\) setSembunyiTeks\(false\)/.test(src)
    && ["teks(labelProduk, setLabelProduk, 'Label produk')", "teks(teksSinar, setTeksSinar, 'Keterangan sinar')", "teks(detailBlending, setDetailBlending, 'Keterangan blending')"].every(t => src.includes(t)));
  cek('ukuran & jarak ke dinding ikut menyalakan tulisan', /s: ikutTulisan\(setUkur\)/.test(src) && /s: ikutTulisan\(setJarakDinding\)/.test(src));
}

console.log(`\n${gagal ? 'GAGAL' : 'OK'}: ${lulus} lulus, ${gagal} gagal`);
if (gagal) process.exit(1);
