import { readFileSync } from 'node:fs';
import * as THREE from 'three';
import { buatModel } from '../app/(portal)/tools-team/_components/desain3d/bangun';
import {
  arahShiftV, type Benda, bendaBaru, daftarRuang, gulungBadan, instalasiDari, keDunia, lensaBadan, lensaDari, lensaDatar, lensaProyektor, rapikanMuat, rapikanProyektorLama,
  type Ruang, sinarProyektor, tandaBentuk, templateRuang,
} from '../app/(portal)/tools-team/_components/desain3d/inti';

let lulus = 0, gagal = 0;
const cek = (n: string, s: boolean, ket = '') => { if (s) { lulus++; console.log(`  ok   ${n}`); } else { gagal++; console.log(`  GAGAL ${n}${ket ? ` - ${ket}` : ''}`); } };
const dekat = (a: number, b: number, e = 1e-6) => Math.abs(a - b) < e;
const D3 = 'app/(portal)/tools-team/_components/desain3d/';

const kuas = new Proxy({}, { get: (_t, k) => (k === 'measureText' ? () => ({ width: 10 }) : String(k).startsWith('create') ? () => ({ addColorStop() {} }) : () => {}), set: () => true });
(globalThis as unknown as { document: unknown }).document = { createElement: () => ({ width: 0, height: 0, getContext: () => kuas }) };

const ruang: Ruang = { p: 8, l: 6, t: 3, lantai: 'kayu', r2: null };
const k = daftarRuang(ruang)[0];
const plafon = (atur: Partial<Benda> = {}) => ({ ...bendaBaru('proyektor', k, { pasangProyektor: 'plafon' }), x: 4, z: 1.5, elev: 2.4, rot: 0, tilt: 0, offsetLensa: 0.5, ...atur }) as Benda;
const lensaDunia = (b: Benda) => keDunia(b, lensaProyektor(b));

console.log('\n1. Pilihan instalasi');
{
  cek('proyektor plafon baru = Ceiling, portabel meja = Desktop (tersimpan eksplisit)',
    bendaBaru('proyektor', k, { pasangProyektor: 'plafon' }).instalasi === 'ceiling' && bendaBaru('proyektor', k, { pasangProyektor: 'meja' }).instalasi === 'desktop');
  cek('data lama tanpa instalasi mengikuti pemasangan', instalasiDari({ pasangProyektor: 'plafon' }) === 'ceiling' && instalasiDari({ pasangProyektor: 'meja' }) === 'desktop' && instalasiDari({}) === 'ceiling');
  cek('arah lens shift: Ceiling ke bawah, Desktop ke atas', arahShiftV({ instalasi: 'ceiling' }) === -1 && arahShiftV({ instalasi: 'desktop' }) === 1);
  cek('ganti instalasi / roll membangun ulang model 3D', tandaBentuk(plafon()) !== tandaBentuk(plafon({ instalasi: 'desktop' })) && tandaBentuk(plafon()) !== tandaBentuk(plafon({ roll: 30 })));
}

console.log('\n2. Ceiling = badan terbalik: lensa pindah sisi, badan tetap di tempat');
{
  const c = plafon(), d = plafon({ instalasi: 'desktop' }), lc = lensaBadan(c), ld = lensaBadan(d);
  cek('lensa pindah ke sisi seberang (x dicerminkan)', dekat(lc[0], -ld[0]) && Math.abs(ld[0]) > 0.05, `${lc[0]} vs ${ld[0]}`);
  cek('tinggi lensa dicerminkan terhadap tengah badan', dekat(lc[1], c.h - ld[1]));
  const [cx] = lensaDunia(c), [dx] = lensaDunia(d);
  cek(`lensa di ruang bergeser ${Math.round(Math.abs(cx - dx) * 100)} cm, badan (x, z, elev) tidak berubah`, dekat(Math.abs(cx - dx), 2 * Math.abs(ld[0])) && c.x === d.x && c.elev === d.elev);
  const sc = sinarProyektor(c, [c], ruang), sd = sinarProyektor(d, [d], ruang);
  const tengahY = (s: typeof sc) => s.sudut.reduce((a, p) => a + p[1], 0) / 4;
  cek('lens shift 50%: Ceiling gambar di bawah sumbu lensa, Desktop di atas', tengahY(sc) < sc.asal[1] - 0.1 && tengahY(sd) > sd.asal[1] + 0.1);
  cek('sinar keluar dari lensa yang dipindah', dekat(sc.asal[0], cx) && dekat(sd.asal[0], dx));
}

console.log('\n3. Putar badan (roll) berapa pun: arah lens shift = arah atas badan fisik');
{
  const salah: string[] = [];
  for (const instalasi of ['ceiling', 'desktop'] as const) {
    for (const roll of [0, 15, 30, 45, 90, 135, -60, -90, 180]) {
      const p = plafon({ instalasi, roll: roll || undefined }), s = sinarProyektor(p, [p], ruang), L = lensaDari(p);
      const pusat = s.sudut.reduce((a, q) => [a[0] + q[0] / 4, a[1] + q[1] / 4, a[2] + q[2] / 4], [0, 0, 0]);
      const sumbu = [s.asal[0] + L.D[0] * (s.jarak - 0.005), s.asal[1] + L.D[1] * (s.jarak - 0.005), s.asal[2] + L.D[2] * (s.jarak - 0.005)];
      const kanan = [-1, 0, 0], g = [pusat[0] - sumbu[0], pusat[1] - sumbu[1], pusat[2] - sumbu[2]];
      const h = g[0] * kanan[0] + g[2] * kanan[2], v = g[1], n = Math.hypot(h, v);
      const fisik = gulungBadan(p, true);
      if (!(n > 0.1 && dekat(h / n, fisik.s, 1e-6) && dekat(v / n, fisik.c, 1e-6))) salah.push(`${instalasi} ${roll}°`);
      const [bx, by] = lensaBadan(p), [x0, y0] = lensaDatar(p), dy0 = y0 - p.h / 2;
      if (!dekat(bx, x0 * fisik.c - dy0 * fisik.s) || !dekat(by - fisik.y, x0 * fisik.s + dy0 * fisik.c)) salah.push(`lensa ${instalasi} ${roll}°`);
    }
  }
  cek('arah geser gambar & letak lensa sesuai badan yang diputar untuk Ceiling / Desktop × 9 sudut roll', salah.length === 0, salah.join(', '));
  const a = sinarProyektor(plafon({ roll: 90 }), [plafon({ roll: 90 })], ruang), b = sinarProyektor(plafon(), [plafon()], ruang);
  cek('roll 90°: gambar potret (lebar & tinggi tertukar)', dekat(a.lebar, b.tinggi) && dekat(a.tinggi, b.lebar));
}

console.log('\n4. Model 3D badan sama dengan perhitungan lensa');
{
  const bahan = { THREE, layar: () => null, model: () => null } as never;
  const salah: string[] = [];
  for (const instalasi of ['ceiling', 'desktop'] as const) {
    for (const roll of [0, 30, 90, 180]) {
      const p = plafon({ instalasi, roll: roll || undefined }), o = buatModel(p, bahan);
      o.updateMatrixWorld(true);
      let laras: THREE.Mesh | null = null, hub: THREE.Mesh | null = null;
      o.traverse(x => {
        const m = x as THREE.Mesh, gp = (m.geometry as THREE.CylinderGeometry | undefined)?.parameters;
        if (m.isMesh && m.geometry?.type === 'CylinderGeometry' && gp?.height === 0.03) laras = m;
        if (m.isMesh && m.geometry?.type === 'CylinderGeometry' && gp?.radiusTop === 0.045) hub = m;
      });
      const pl = new THREE.Vector3(), ph = new THREE.Vector3();
      (laras as THREE.Mesh | null)?.getWorldPosition(pl); (hub as THREE.Mesh | null)?.getWorldPosition(ph);
      const [lx, ly] = lensaBadan(p);
      if (!laras || !dekat(pl.x, lx, 1e-6) || !dekat(pl.y, ly, 1e-6)) salah.push(`lensa ${instalasi} ${roll}° (${pl.x.toFixed(3)}, ${pl.y.toFixed(3)} vs ${lx.toFixed(3)}, ${ly.toFixed(3)})`);
      if (roll === 0 && (!hub || ph.y < p.h)) salah.push(`bracket ${instalasi} tidak di atas badan`);
    }
  }
  cek('laras lensa di model = posisi lensa hitungan; bracket tetap di atas badan (Ceiling / Desktop)', salah.length === 0, salah.join(', '));
}

console.log('\n5. Desain lama tidak bergeser');
{
  const lama = { ...plafon(), instalasi: undefined } as Benda, desk = { ...bendaBaru('proyektor', k, { pasangProyektor: 'meja' }), instalasi: undefined } as Benda;
  const r = rapikanProyektorLama(lama), tegak = { ...lama, instalasi: 'desktop' as const };
  const a = lensaDunia(tegak), b = lensaDunia(r);
  cek('proyektor plafon lama jadi Ceiling, lensa tetap di titik yang sama (badan yang digeser)', r.instalasi === 'ceiling' && dekat(a[0], b[0]) && dekat(a[1], b[1]) && dekat(a[2], b[2]) && r.x !== lama.x);
  const rd = rapikanProyektorLama(desk);
  cek('proyektor meja lama jadi Desktop tanpa bergeser', rd.instalasi === 'desktop' && rd.x === desk.x && rd.z === desk.z && rd.elev === desk.elev);
  const baru = plafon();
  cek('proyektor yang sudah punya instalasi tidak diubah & rapikan berulang tetap sama', rapikanProyektorLama(baru) === baru && JSON.stringify(rapikanMuat(rapikanMuat([lama]))) === JSON.stringify(rapikanMuat([lama])));
  const sim = templateRuang('simulator', 2).benda.filter(x => x.jenis === 'proyektor');
  cek('proyektor rig template simulator: Desktop, lens shift 0 (susunan sinar tetap)', sim.length > 0 && sim.every(x => x.instalasi === 'desktop' && (x.offsetLensa ?? 0) === 0));
}

console.log('\n6. Panel & jalur buka desain');
{
  const atur = readFileSync(`${D3}panel/benda/AturProyektor.tsx`, 'utf8');
  cek('panel posisi punya pilihan Instalasi Ceiling / Desktop', atur.includes('label="Instalasi (menu Installation proyektor)"') && atur.includes("set({ instalasi: v })"));
  cek('ganti pemasangan ikut mengganti instalasi bawaan', atur.includes('instalasi: instalasiBawaan({ pasangProyektor: pasang })'));
  const jalur = [['simpan/useSimpanDesain.ts', 2], ['simpan/DrafDesain.tsx', 1], ['aksi/useAksiDesain.ts', 1], ['panel/ModalSimpan.tsx', 1]] as const;
  const kurang = jalur.filter(([f, n]) => (readFileSync(`${D3}${f}`, 'utf8').match(/rapikanMuat\(/g) ?? []).length < n).map(([f]) => f);
  cek('semua jalur buka desain (server, file, draf, template Admin, simpanan lokal) merapikan proyektor lama', kurang.length === 0, kurang.join(', '));
}

console.log(`\n${gagal ? 'GAGAL' : 'OK'}: ${lulus} lulus, ${gagal} gagal`);
if (gagal) process.exit(1);
