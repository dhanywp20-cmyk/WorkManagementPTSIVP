import {
  type Benda, cermin, dindingAcuan, jumlahDalamSinar, keDinding, larikMelingkar, lensaDari, selisihLangkah, sinarProyektor, terapkanLangkah,
} from '../app/(portal)/tools-team/_components/desain3d/inti';

let lulus = 0, gagal = 0;
function cek(nama: string, syarat: boolean) {
  if (syarat) { lulus++; console.log(`  ok   ${nama}`); } else { gagal++; console.log(`  GAGAL ${nama}`); }
}
const dekat = (a: number, b: number, e = 1e-3) => Math.abs(a - b) < e;
const K = { x0: 0, p: 10, l: 8, t: 4 };
const RUANG = { p: 10, l: 8, t: 4, lantai: 'polos' as const, r2: null };
const PROJ: Benda = { id: 'p', jenis: 'proyektor', nama: 'P', x: 4, z: 5, rot: 180, w: 0.44, h: 0.14, d: 0.36, elev: 3, pasangProyektor: 'plafon', throwRatio: 1.6, geserLensaH: 0.1, tilt: -3 };
const LAYAR: Benda = { id: 'l', jenis: 'layar', nama: 'L', x: 4, z: 0.05, rot: 0, w: 3, h: 1.7, d: 0.05, elev: 0.9 };

console.log('\n1. Dinding acuan');
cek('proyektor menyinari dinding depan', dindingAcuan(PROJ, K) === 'depan');
cek('layar menempel di dinding depan', dindingAcuan(LAYAR, K) === 'depan');
cek('proyektor rot 90 menyinari dinding kanan', dindingAcuan({ ...PROJ, rot: 90 }, K) === 'kanan');

console.log('\n2. Salin ke dinding: rotasi kaku');
const jarakDepan = (b: Benda) => b.z;
const h = keDinding([PROJ, LAYAR], ['p', 'l'], K, 'depan', 'kanan');
const [p2, l2] = h.baru;
cek('2 salinan dibuat, asli tetap', h.benda.length === 4 && h.baru.length === 2);
cek('proyektor menghadap dinding kanan', dindingAcuan(p2, K) === 'kanan' && p2.rot === 90);
cek('jarak proyektor ke dinding kanan = jarak asli ke dinding depan', dekat(K.p - p2.x, jarakDepan(PROJ)));
cek('layar menempel di dinding kanan menghadap ke dalam', dekat(K.p - l2.x, LAYAR.z) && l2.rot === 270);
cek('tinggi, tilt & lens shift sama persis', p2.elev === PROJ.elev && p2.tilt === PROJ.tilt && p2.geserLensaH === PROJ.geserLensaH);
const s0 = sinarProyektor(PROJ, [PROJ, LAYAR], RUANG), s1 = sinarProyektor(p2, [p2, l2], RUANG);
cek('salinan menyinari layar salinannya', s1.layar?.id === l2.id);
cek('ukuran gambar & jarak lempar identik', dekat(s0.jarak, s1.jarak) && dekat(s0.lebar, s1.lebar) && dekat(s0.tinggi, s1.tinggi));
const belakang = keDinding([PROJ], ['p'], K, 'depan', 'belakang').baru[0];
cek('ke dinding belakang: jarak lempar sama', dekat(K.l - belakang.z, PROJ.z) && belakang.rot === 0);
cek('offset sepanjang dinding ikut berputar (kiri layar tetap kiri)', dekat(belakang.x, K.p - PROJ.x));
const kecil = { ...K, l: 3 };
const jepit = keDinding([{ ...PROJ, x: 9 }], ['p'], kecil, 'depan', 'kiri');
cek('dinding tujuan pendek: posisi dijepit & dilaporkan', jepit.dijepit === 1 && jepit.baru[0].z >= 0 && jepit.baru[0].z <= kecil.l);
const pindah = keDinding([PROJ, LAYAR], ['p'], K, 'depan', 'kiri', false);
cek('mode pindah: tidak menambah benda', pindah.benda.length === 2 && pindah.benda[0].id === 'p' && pindah.benda[0].rot === 270 && dindingAcuan(pindah.benda[0], K) === 'kiri');

console.log('\n3. Cermin');
const c = cermin([PROJ], ['p'], K, 'x').baru[0];
cek('kiri↔kanan: x dicerminkan, rot dibalik', dekat(c.x, K.p - PROJ.x) && c.rot === 180);
cek('lens shift horizontal dibalik agar gambar simetris', c.geserLensaH === -0.1);
const sc0 = sinarProyektor(PROJ, [PROJ, LAYAR], RUANG), cl = cermin([PROJ, LAYAR], ['p', 'l'], K, 'x').baru;
const sc1 = sinarProyektor(cl[0], cl, RUANG);
cek('gambar cermin: jarak & ukuran sama', dekat(sc0.jarak, sc1.jarak) && dekat(sc0.lebar, sc1.lebar));
const cz = cermin([PROJ], ['p'], K, 'z').baru[0];
cek('depan↔belakang: z dicerminkan, menghadap belakang', dekat(cz.z, K.l - PROJ.z) && cz.rot === 0 && dindingAcuan(cz, K) === 'belakang');

console.log('\n4. Larik melingkar');
const kursi: Benda = { id: 'k', jenis: 'kursi', nama: 'K', x: 6, z: 4, rot: 270, w: 0.5, h: 0.9, d: 0.5, elev: 0 };
const lk = larikMelingkar(kursi, [5, 4], 4);
cek('4 total = 3 salinan', lk.length === 3);
cek('jari-jari tetap 1 m', lk.every(b => dekat(Math.hypot(b.x - 5, b.z - 4), 1)));
cek('salinan berlawanan ada di seberang pusat', lk.some(b => dekat(b.x, 4) && dekat(b.z, 4)));
const hadapPusat = (b: Benda) => { const r = (b.rot * Math.PI) / 180; return dekat(Math.sin(r), (5 - b.x) / 1, 1e-6) && dekat(Math.cos(r), (4 - b.z) / 1, 1e-6); };
cek('semua salinan tetap menghadap pusat', [kursi, ...lk].every(hadapPusat));
cek('busur 180° dengan 3 benda: ujung di seberang', dekat(larikMelingkar(kursi, [5, 4], 3, 180)[1].x, 4));

console.log('\n5. Ulangi transformasi (Ctrl+D)');
const geser = { ...kursi, x: 6.8, rot: 300 };
const L = selisihLangkah(kursi, geser);
cek('langkah terbaca', dekat(L.dx, 0.8) && L.dRot === 30);
const lagi = terapkanLangkah(geser, L, { x: 10, z: 8 });
cek('langkah diulang', dekat(lagi.x, 7.6) && lagi.rot === 330 && lagi.id !== geser.id);

console.log('\n6. Benda di dalam sinar (prioritas shadow map)');
const B: Benda = { ...PROJ, id: 'b', z: 3, elev: 2.6 };
cek('proyektor lain di depan lensa terhitung', jumlahDalamSinar(PROJ, [PROJ, B]) === 1);
cek('benda di belakang proyektor tidak terhitung', jumlahDalamSinar(PROJ, [PROJ, { ...B, z: 7 }]) === 0);
cek('lensa searah dengan arah tengah kerucut', lensaDari(PROJ).D[2] < 0);

console.log(`\n${lulus} lulus, ${gagal} gagal`);
if (gagal) process.exit(1);
