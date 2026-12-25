import { readFileSync } from 'fs';
import {
  bendaBaru, cakupanProyektor, cekRuangGerak, hasilPadaJarak, isiDariKatalog, lengkapiDariKatalog, perluDataResmi, type KatalogTdc, type ModelTdc, daftarRuang, KATEGORI_RUANG, luberLayar, masukkanKeLayar, permukaanBenda, sinarProyektor, permukaanPersegi, permukaanRuang, proyektorKeLayar,
  templateRuang, type Benda, type Ruang, bolaBidang, mataPilot, lensaDari,
} from '../app/(portal)/tools-team/_components/desain3d/inti';
import { bacaSinar } from './bantu/sumber';

let lulus = 0, gagal = 0;
const cek = (n: string, s: boolean, ket = '') => { if (s) { lulus++; console.log(`  ok   ${n}`); } else { gagal++; console.log(`  GAGAL ${n}${ket ? ` - ${ket}` : ''}`); } };
const pr = (n: number) => `${Math.round(n * 1000) / 10}%`;
const proyektorDi = (b: Benda[]) => b.filter(x => x.jenis === 'proyektor');

console.log('\n1. Alat ukur');
{
  const k = { x0: 0, p: 8, l: 6, t: 3 };
  const layar = bendaBaru('layar', k, { diag: 120 });
  const menjauh = { ...bendaBaru('proyektor', k, { pasangProyektor: 'plafon' }), rot: 0 };
  const c = cakupanProyektor([menjauh], permukaanBenda(layar));
  cek('proyektor membelakangi layar: 0% tertutup, 100% meleset', c.tertutup === 0 && c.meleset[0] === 1);
  const dinding = permukaanRuang(k, 'depan');
  cek('dinding depan: titik sampel di z = 0, normal ke dalam ruang', dinding.kena([4, 1.5, 3], [0, 0, -1]) !== null && dinding.kena([4, 1.5, 3], [0, 0, 1]) === null);
}

console.log('\n2. Template kategori');
const kategoriProyektor = KATEGORI_RUANG.filter(k => proyektorDi(templateRuang(k.id).benda).length);
cek('template yang memakai proyektor: mapping cekung, cembung, objek, immersive, simulator',
  kategoriProyektor.map(k => k.id).sort().join() === ['immersive', 'mapping-cembung', 'mapping-lengkung', 'mapping-objek', 'simulator'].join());
for (const id of ['mapping-lengkung', 'mapping-cembung', 'simulator'] as const) {
  const t = templateRuang(id), proj = proyektorDi(t.benda), bidang = t.benda.find(b => b.jenis === 'bidang')!;
  const c = cakupanProyektor(proj, permukaanBenda(bidang));
  cek(`${id}: layar tertutup >= 99% (${pr(c.tertutup)})`, c.tertutup >= 0.99, c.celah.join('/'));
  cek(`${id}: ada area blending 10-40% (${pr(c.tumpang)})`, c.tumpang >= 0.1 && c.tumpang <= 0.4);
  cek(`${id}: zoom yang dipakai ada di rentang lensanya`, proj.every(p => (p.throwRatio ?? 0) >= (p.trMin ?? 0) - 1e-9 && (p.throwRatio ?? 0) <= (p.trMax ?? 9) + 1e-9));
}
{
  const t = templateRuang('mapping-objek'), proj = proyektorDi(t.benda);
  const [cx, cz, y0, w, h] = [6, 5, 0.4, 1.2, 1.6];
  const sisi = [
    permukaanPersegi('sisi depan', [cx, y0 + h / 2, cz + w / 2], [1, 0, 0], [0, 1, 0], [0, 0, 1], w, h),
    permukaanPersegi('sisi belakang', [cx, y0 + h / 2, cz - w / 2], [-1, 0, 0], [0, 1, 0], [0, 0, -1], w, h),
    permukaanPersegi('sisi kanan', [cx + w / 2, y0 + h / 2, cz], [0, 0, -1], [0, 1, 0], [1, 0, 0], w, h),
    permukaanPersegi('sisi kiri', [cx - w / 2, y0 + h / 2, cz], [0, 0, 1], [0, 1, 0], [-1, 0, 0], w, h),
  ];
  const cs = sisi.map(s => cakupanProyektor(proj, s));
  cek(`mapping-objek: keempat sisi objek tersinari sampai bawah (${cs.map(c => pr(c.tertutup)).join(' / ')})`, cs.every(c => c.tertutup >= 0.99));
  const atas = cakupanProyektor(proj, permukaanPersegi('atas', [cx, y0 + h, cz], [1, 0, 0], [0, 0, -1], [0, 1, 0], w, w));
  cek('mapping-objek: puncak objek tersinari', atas.tertutup >= 0.99);
}
{
  const t = templateRuang('immersive'), proj = proyektorDi(t.benda), k = daftarRuang(t.ruang)[0];
  for (const s of ['depan', 'belakang', 'kiri', 'kanan', 'lantai'] as const) {
    const c = cakupanProyektor(proj, permukaanRuang(k, s));
    cek(`immersive: ${s} tertutup dari lantai sampai plafon (${pr(c.tertutup)})`, c.tertutup >= 0.99, c.celah.join('/'));
  }
  const lantai = proj.filter(p => (p.tilt ?? 0) === -90);
  const satu = cakupanProyektor(lantai.slice(0, 1), permukaanRuang(k, 'lantai')).tertutup;
  cek(`immersive: lantai 6 × 6 m perlu 2 × ET-ELU20 blending - badan asli & tonjolan lensa 275 mm, satu unit hanya ${pr(satu)}`,
    lantai.length === 2 && satu < 0.95 && cakupanProyektor(lantai, permukaanRuang(k, 'lantai')).tertutup >= 0.99 && lantai.every(p => p.elev + p.h <= t.ruang.t));
}
{
  const t = templateRuang('simulator'), proj = proyektorDi(t.benda), bidang = t.benda.find(b => b.jenis === 'bidang')!;
  const pesawat = t.benda.find(b => b.jenis === 'objek')!, bl = bolaBidang(bidang), mata = mataPilot(pesawat);
  cek('simulator (contoh Opsi 3): layar cekung bola Ø 4 m (jari-jari 2 m), busur 225°, tinggi 3 m, atas tertutup sampai puncak', bidang.bentukBidang === 'bola' && bidang.jariBidang === 2 && bidang.busur === 225
    && bidang.h === 3 && bidang.atasBola === 90);
  cek('simulator: pesawat 3 m, mata pilot tepat di pusat bola (± 1 cm)', pesawat.bentukObjek === 'pesawat' && pesawat.d === 3
    && Math.hypot(mata[0] - bidang.x, mata[1] - (bidang.elev + bl.yP), mata[2] - (bidang.z + bl.zP)) < 0.01);
  cek('simulator: 4 proyektor melayang di luar bola (lensa >= 10 cm di luar layar) & di bawah plafon',
    proj.length === 4 && proj.every(p => { const O = lensaDari(p).O; return p.tanpaTiang && Math.hypot(O[0] - mata[0], O[1] - mata[1], O[2] - mata[2]) >= bl.R + 0.1 && p.elev + p.h <= t.ruang.t; }));
}

console.log('\n3. Tambah proyektor ke layar (proyektorKeLayar)');
const RUANG: [string, Ruang][] = [
  ['meeting 8 x 6 x 3', { p: 8, l: 6, t: 3, lantai: 'kayu', r2: null }],
  ['kelas 10 x 8 x 3,2', { p: 10, l: 8, t: 3.2, lantai: 'keramik', r2: null }],
  ['aula 16 x 20 x 7', { p: 16, l: 20, t: 7, lantai: 'karpet', r2: null }],
];
for (const [nama, ruang] of RUANG) {
  const k = daftarRuang(ruang)[0];
  for (const diag of [100, 120, 150]) {
    const layar = bendaBaru('layar', k, { diag });
    const p = proyektorKeLayar(bendaBaru('proyektor', k, { pasangProyektor: 'plafon' }), layar, k, ruang);
    const c = cakupanProyektor([p], permukaanBenda(layar));
    cek(`${nama}, layar ${diag}": lurus, tertutup ${pr(c.tertutup)}, meleset ${pr(c.meleset[0])}`, (p.tilt ?? 0) === 0 && c.tertutup >= 0.99 && c.meleset[0] <= 0.02,
      `tilt ${p.tilt} elev ${p.elev}`);
  }
}
{
  const ruang = RUANG[2][1], k = daftarRuang(ruang)[0];
  const layar = bendaBaru('layar', k, { diag: 100 });
  const p = proyektorKeLayar(bendaBaru('proyektor', k, { pasangProyektor: 'plafon' }), layar, k, ruang);
  cek('aula 7 m + layar 100": diturunkan (drop pole) ke tepi atas layar, bukan menunduk tajam', (p.tilt ?? 0) === 0 && p.elev < 3, `elev ${p.elev}`);
  const r2: Ruang = { p: 8, l: 5, t: 3, lantai: 'kayu', r2: null };
  const k2 = daftarRuang(r2)[0];
  const l2 = bendaBaru('layar', k2, { diag: 130 });
  const p2 = proyektorKeLayar(bendaBaru('proyektor', k2, { pasangProyektor: 'plafon' }), l2, k2, r2);
  const c2 = cakupanProyektor([p2], permukaanBenda(l2));
  cek(`ruang 5 m + layar 130": zoom ke TR ${p2.throwRatio} (TR 1,6 tidak muat) & tetap pas (${pr(c2.tertutup)})`,
    (p2.throwRatio ?? 0) < 1.6 && (p2.throwRatio ?? 0) > 1.39 && c2.tertutup >= 0.99 && c2.meleset[0] <= 0.02);
  const l3 = bendaBaru('layar', k2, { diag: 150 });
  const p4 = proyektorKeLayar(bendaBaru('proyektor', k2, { pasangProyektor: 'plafon' }), l3, k2, r2);
  const c4 = cakupanProyektor([p4], permukaanBenda(l3));
  cek(`ruang 5 m + layar 150" (tidak muat): zoom terlebar TR 1,39, gambar di dalam layar (${pr(c4.tertutup)}, meleset ${pr(c4.meleset[0])})`,
    p4.throwRatio === 1.39 && c4.tertutup < 0.99 && c4.meleset[0] <= 0.02);
  const kiri = { ...bendaBaru('layar', k2, { diag: 100 }), x: 0.05, z: 2.5, rot: 90 };
  const p3 = proyektorKeLayar(bendaBaru('proyektor', k2, { pasangProyektor: 'plafon' }), kiri, k2, r2);
  const c3 = cakupanProyektor([p3], permukaanBenda(kiri));
  cek(`layar dinding kiri: pas (${pr(c3.tertutup)}), menghadap layar`, c3.tertutup >= 0.99 && p3.rot === 270);
  const pm = proyektorKeLayar(bendaBaru('proyektor', k, { pasangProyektor: 'meja' }), bendaBaru('layar', k, { diag: 100 }), k, ruang);
  cek('proyektor meja: tinggi meja tidak diubah', pm.elev === bendaBaru('proyektor', k, { pasangProyektor: 'meja' }).elev);
}

console.log('\n4. Tepi cahaya & Mask ke bidang');
{
  const sinar = bacaSinar();
  cek('sel di tepi layar / bidang (sudut di permukaan berbeda) dipecah halus, bukan dibuang (zigzag)',
    /const satuSel = \(q: \(Kena \| null\)\[\]\): q is Kena\[\] => q\.every\(x => !!x && x\.id === q\[0\]!\.id && sePermukaan\(q\[0\]!, x\)\)/.test(sinar)
    && /else tepiHalus\(s4,/.test(sinar));
  cek('tepi bayangan & tepi layar dicari dengan bagi dua sinar (tidak bertangga selebar sub-sel)', /if \(anggota\(h\)\) \{ lo = t; kenaLo = h; \} else hi = t;/.test(sinar));
  cek('bagi dua adaptif sampai ± 2 mm di permukaan: sinar miring di tepi layar tetap rapat ke bingkai',
    /TEPAT = 0\.002/.test(sinar) && /if \(n >= langkahBagi && \(\(hi - lo\) \* sudut \* kenaLo\.p\.distanceTo\(O\)\) \/ Math\.max\(0\.1, kenaLo\.cos\) < TEPAT\) break;/.test(sinar));
  cek('sudut layar (dua tepi bertemu di satu sub-sel) ikut terisi: titik tepi tambahan di antara dua titik potong',
    /for \(const f of \[0\.25, 0\.5, 0\.75\]\)/.test(sinar) && /poli\.splice\(ie \+ 1, 0, \.\.\.baru\);/.test(sinar));
  cek('sel datar di sebelah sel tepi ikut dipecah halus (ujung sudut layar yang menyembul ke sel lantai tidak hilang)', /if \(satu && !lengkung && \(kasar \|\| !dekatTepi\(i, j\)\)\)/.test(sinar));
  const D3 = 'app/(portal)/tools-team/_components/desain3d/';
  cek('lis / bingkai layar tidak menghalangi sinar: tanpa bayangan & dilewati penembak sinar',
    /const garisTepi = \(m: T\.Mesh\) => \{ m\.userData\.tanpaBayangan = true; return m; \};/.test(readFileSync(`${D3}bangun/mapping.ts`, 'utf8'))
    && /return !!o\.userData\.tanpaBayangan \|\|/.test(readFileSync(`${D3}mesin/penembak.ts`, 'utf8'))
    && /if \(!\(o as T\.Mesh\)\.isMesh \|\| o\.userData\.tanpaBayangan\) return;\s*o\.castShadow = true;/.test(readFileSync(`${D3}bangun/index.ts`, 'utf8')));
  cek('benda gantung (tiang plafon, berapa pun tingginya, atau ≥ 1,6 m) tidak memberi bayangan lampu ruang di lantai; bayangan dari lampu proyektor tetap',
    /export const ELEV_GANTUNG = 1\.6;/.test(readFileSync(`${D3}bangun/index.ts`, 'utf8'))
    && /const gantung = \(\) => g\.matrixWorld\.elements\[13\] >= ELEV_GANTUNG \|\| g\.children\.some\(c => c\.userData\.peran === 'tiang' && c\.visible\);/.test(readFileSync(`${D3}bangun/index.ts`, 'utf8'))
    && /isOrthographicCamera && gantung\(\)\) o\.modelViewMatrix\.makeScale\(0, 0, 0\)/.test(readFileSync(`${D3}bangun/index.ts`, 'utf8')));
  cek('pojok ruangan (lantai-dinding) bukan "satu permukaan": dibedakan per mesh & normal', /if \(a\.kunci === b\.kunci\) return d > 0\.7;/.test(sinar));
  cek('bidang gambar diangkat tegak lurus permukaan (tidak tenggelam di layar lengkung yang disinari miring)',
    /hit\.titik\.clone\(\)\.addScaledVector\(n, ANGKAT\)/.test(sinar) && /melengkung\(q\)/.test(sinar));
  cek('cahaya hanya di sisi yang menghadap lensa: tidak tembus ke balik layar / melayang di dinding yang disembunyikan',
    /side: THREE\.FrontSide,\s*blending: THREE\.AdditiveBlending/.test(sinar) && !/LineSegments/.test(sinar));
  cek('zona blending dipotong halus: bingkai lawan + sudut datang kedua lensa (COS_MIN)',
    /cos\(A\.O\) - COS_MIN, cos\(B\.O\) - COS_MIN/.test(readFileSync('app/(portal)/tools-team/_components/desain3d/mesin/cahaya/blending.ts', 'utf8')));
  cek('Mask ke bidang: hanya cahaya di layar / bidang yang digambar', /const bolehZona = \(id: string \| null\) => !p\.maskBidang \|\| diBidang\(id\);/.test(sinar) && /const bolehId = \(id: string \| null\) => !diBenda\(id\) && bolehZona\(id\);/.test(sinar));
  cek('semua template termasuk simulator 225° (Opsi 2, 3, 4): sinar nyata tanpa Mask - cahaya lewat tepi layar tetap jatuh ke dinding / lantai, tidak disembunyikan',
    KATEGORI_RUANG.every(k => proyektorDi(templateRuang(k.id).benda).every(p => !p.maskBidang))
    && [1, 2, 3].every(o => proyektorDi(templateRuang('simulator', o).benda).every(p => !p.maskBidang)));
  cek('terang cahaya per titik mengikuti jarak² & sudut datang (bukan warna rata di semua permukaan)',
    /return Math\.max\(0\.05, cosT\) \/ \(cosA \*\* 3 \* d2\);/.test(sinar) && /vertexColors: true,\s*opacity: bg\.opasitas/.test(sinar) && /q\.map\(x => faktor\(x\.p, x\.n\)\)/.test(sinar));
  const mesin = readFileSync('app/(portal)/tools-team/_components/desain3d/mesin/gizmo-seret.ts', 'utf8');
  cek('putar gizmo > 90°: sudut dibaca dari arah muka benda (quaternion), bukan rotation.y',
    /new THREE\.Vector3\(0, 0, 1\)\.applyQuaternion\(o\.quaternion\)/.test(mesin) && !/o\.rotation\.y \* 180/.test(mesin));
  cek('Objek Saya ikut menyimpan pilihan Mask', /maskBidang: 'bool'/.test(readFileSync('lib/tools/objek-saya.ts', 'utf8')));
}

console.log('\nCahaya keluar layar');
{
  const r: Ruang = { p: 8, l: 6, t: 3, lantai: 'kayu', r2: null };
  const k = daftarRuang(r)[0];
  const layar = bendaBaru('layar', k, { diag: 120, rasio: '16:9' });
  const p0 = bendaBaru('proyektor', k, { pasangProyektor: 'plafon', rasioProyektor: '16:10', trMin: 1.2, trMax: 2, throwRatio: 1.5 });
  const pas = proyektorKeLayar(p0, layar, k, r);
  const lb = luberLayar(pas, layar);
  cek('sinyal 16:10 di layar 16:9: cahaya keluar ±17 cm total atas-bawah', Math.abs(lb.atas + lb.bawah - (layar.w * 0.625 - layar.h)) < 0.02, JSON.stringify(lb));
  cek('notifikasi muncul di Cek ruang & proyeksi', cekRuangGerak([layar, pas], r).some(c => c.kode === 'proyeksi' && /cahaya keluar/.test(c.pesan)));
  const hasil = masukkanKeLayar(pas, layar, k, r);
  cek('Masukkan cahaya: rasio sinyal mengikuti layar, tidak ada cahaya keluar, tanpa mask', hasil.benda.rasioProyektor === '16:9' && hasil.sisa.maks <= 0.01 && !hasil.dimask, JSON.stringify(hasil.sisa));
  cek('setelah dimasukkan: notifikasi hilang', !cekRuangGerak([layar, hasil.benda], r).some(c => c.kode === 'proyeksi'));
  const lebar = sinarProyektor(hasil.benda, [layar, hasil.benda], r);
  cek('gambar tetap menutup layar', Math.abs(lebar.lebar - layar.w) < 0.02 && Math.abs(lebar.tinggi - layar.h) < 0.02, `${lebar.lebar} ${lebar.tinggi}`);
  const kaku = { ...p0, trMin: 1.2, trMax: 1.2, throwRatio: 1.2 };
  const dipaksa = masukkanKeLayar({ ...kaku, x: 4, z: 5.5, rasioProyektor: '4:3', koefRasio: { '4:3': [1.2, 1.2, 0, 0] } }, layar, k, r);
  cek('rasio layar tidak tersedia: gambar dikecilkan masuk layar atau di-mask', dipaksa.sisa.maks <= 0.01 || dipaksa.benda.maskBidang === true, JSON.stringify(dipaksa.sisa));
  cek('mask aktif: tidak diberi notifikasi lagi', !cekRuangGerak([layar, { ...pas, maskBidang: true }], r).some(c => c.kode === 'proyeksi'));
}

console.log('\nUkuran gambar = ukuran layar setelah Posisikan otomatis');
{
  const r: Ruang = { p: 8, l: 6, t: 3, lantai: 'kayu', r2: null };
  const k = daftarRuang(r)[0];
  const ok = [100, 120, 135, 150].every(diag => {
    const layar = bendaBaru('layar', k, { diag, rasio: '16:9' });
    const p = proyektorKeLayar(bendaBaru('proyektor', k, { pasangProyektor: 'plafon', trMin: 1.09, trMax: 1.77, throwRatio: 1.4, koreksiJarak: 0.03 }), layar, k, r);
    const s = sinarProyektor(p, [layar, p], r);
    return Math.abs(s.lebar - layar.w) < 0.001 && Math.abs(s.tinggi - layar.h) < 0.001;
  });
  cek('lebar & tinggi gambar sama dengan layar (selisih < 1 mm) untuk 100", 120", 135", 150"', ok);
}

console.log('\nIluminansi sama dengan kalkulator Panasonic (PT-VMZ61 + Supplied lens, 16:9)');
{
  const data = JSON.parse(readFileSync('lib/data/panasonic-tdc.json', 'utf8')) as { model: ModelTdc[] };
  const r: Ruang = { p: 8, l: 6, t: 3, lantai: 'kayu', r2: null };
  const k = daftarRuang(r)[0];
  const m = data.model.find(x => x.n === 'PT-VMZ61')!, l = m.l.find(x => x.n === 'Supplied lens')!;
  const p0 = bendaBaru('proyektor', k, { pasangProyektor: 'plafon' });
  const p = { ...p0, ...isiDariKatalog(p0, m, l, '16:9', '2.79') };
  const h = hasilPadaJarak(p, 3);
  cek('projector output 16:9 = 5.580 lm (90% dari 6.200 lm panel 16:10), sama dengan kalkulator resmi', Math.round(h.lumenGambar) === 5580);
  const resmi = 5580 / (2.741 * 1.542);
  cek('gambar 2,741 × 1,542 m: 1.320 lx, sama dengan kalkulator resmi', Math.round(resmi) === 1320 && Math.abs(5580 / (h.lebar * h.tinggi) - h.lux!) < 1);
}

console.log('\nDesain tersimpan lama dilengkapi data resmi (Immersive ET-ELU20 16:9)');
{
  const katalog = JSON.parse(readFileSync('lib/data/panasonic-tdc.json', 'utf8')) as KatalogTdc;
  const r: Ruang = { p: 6, l: 6, t: 3.5, lantai: 'polos', r2: null };
  const lama: Benda = { ...bendaBaru('proyektor', daftarRuang(r)[0], { pasangProyektor: 'plafon' }), nama: 'PT-MZ882 dinding kiri 3', modelProduk: 'Panasonic PT-MZ882 + ET-ELU20',
    rasioProyektor: '16:9', throwRatio: 0.304, trMin: 0.304, trMax: 0.3277, koreksiJarak: 0.029388, lumen: 8200, resolusiProyektor: undefined, koefRasio: undefined };
  const [baru] = lengkapiDariKatalog([lama], katalog);
  const h = hasilPadaJarak(baru, 1.771);
  cek('data resmi terisi: panel WUXGA, koefisien per rasio, nama tetap', baru.resolusiProyektor === 'WUXGA' && !!baru.koefRasio && baru.nama === lama.nama);
  cek('hasil sama dengan kalkulator: L 1,771 m -> 5,323 × 2,994 m, 7.380 lm, 463 lx',
    Math.abs(h.lebar - 5.323) < 0.002 && Math.abs(h.tinggi - 2.994) < 0.002 && Math.round(h.lumenGambar) === 7380 && Math.round(h.lux!) === 463, `${h.lebar} ${h.tinggi} ${h.lumenGambar} ${h.lux}`);
  cek('proyektor dengan data lengkap tidak diubah', lengkapiDariKatalog([baru], katalog)[0] === baru);
  const tpl = templateRuang('immersive').benda.find(b => b.jenis === 'proyektor')!;
  cek('template baru sudah membawa koefisien resmi, tidak perlu dilengkapi', !!tpl.koefRasio && !perluDataResmi(tpl));
}

console.log(`\n${gagal ? 'GAGAL' : 'OK'}: ${lulus} lulus, ${gagal} gagal`);
process.exit(gagal ? 1 : 0);
