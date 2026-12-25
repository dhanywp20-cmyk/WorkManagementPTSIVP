import { readFileSync } from 'node:fs';
import {
  bendaBaru, daftarBenda, daftarPandang2D, gambar2D, potongan2D, proyektorPandang, tembakanProyektor, type Benda, type Ruang,
} from '../app/(portal)/tools-team/_components/desain3d/inti';
import { isiTampak2D, legendaTampak2D, namaArah, OPSI_2D_PENUH } from '../app/(portal)/tools-team/_components/desain3d/ekspor/svg-tampak-2d';

let lulus = 0, gagal = 0;
const cek = (n: string, s: boolean, ket = '') => { if (s) { lulus++; console.log(`  ok   ${n}`); } else { gagal++; console.log(`  GAGAL ${n}${ket ? ` - ${ket}` : ''}`); } };
const dekat = (a: number, b: number, tol = 1e-6) => Math.abs(a - b) <= tol;
const ruang: Ruang = { p: 7, l: 9, t: 2.4, lantai: 'kayu', r2: null };
const kosong = { x0: 0, p: 7, l: 9, t: 2.4 };
const dasar = { ...bendaBaru('proyektor', kosong), elev: 2.0, tilt: 0, throwRatio: 0.5, trMin: 0.5, trMax: 0.5, ventBuang: undefined, ventMasuk: undefined } as Benda;
const arahKe = (sisi: string) => [0, 90, 180, 270].find(r => tembakanProyektor(ruang, [{ ...dasar, x: 3.5, z: 4.5, rot: r }])[0].c.sasaran === sisi)!;
const rKiri = arahKe('kiri'), rKanan = arahKe('kanan');

console.log('\n1. Pilihan gambar 2D = denah + dinding yang ditembak saja');
cek('tanpa proyektor: denah + 4 tampak', daftarPandang2D(ruang, []).map(x => x.kunci).join() === 'atas,depan,belakang,kiri,kanan');
const kiri = [2, 5].map((z, i) => ({ ...dasar, id: `k${i}`, nama: 'Vivitek DH2360Z-ST', x: 3.2, z, rot: rKiri }));
const kanan = [2, 5].map((z, i) => ({ ...dasar, id: `n${i}`, nama: 'Vivitek DH2360Z-ST', x: 3.8, z, rot: rKanan }));
const semua = [...kiri, ...kanan];
const daftar = daftarPandang2D(ruang, semua);
cek('dinding kiri & kanan (9 m) saja, dinding 7 m tidak muncul', daftar.map(x => x.label).join(' | ') === 'Denah | Dinding kiri 9 m | Dinding kanan 9 m', daftar.map(x => x.label).join(' | '));
const pKiri = daftar[1];
cek('proyektor di tampak kiri = yang menembak kiri saja', proyektorPandang(pKiri, ruang, semua).map(b => b.id).sort().join() === 'k0,k1');
cek('denah memuat semua proyektor', proyektorPandang(daftar[0], ruang, semua).length === 4);

console.log('\n2. Potongan seperti gambar referensi: sinar segitiga ke dinding');
const t = potongan2D(pKiri, ruang, semua);
const k = t.ruang[0];
cek('hanya badan proyektor ke kiri yang digambar', t.bentuk.every(b => b.id.startsWith('k')) && t.bentuk.length === 2);
cek('satu kotak ruang, tinggi 2.400', t.ruang.length === 1 && dekat(k.v1 - k.v0, 2400, 0.5));
cek('sinar kembar digabung jadi satu', t.sinar.length === 1);
cek('sinar di dalam ruang', t.sinar.every(s => s.poligon.every(([u, v]) => u >= k.u0 - 1 && u <= k.u1 + 1 && v >= k.v0 - 1 && v <= k.v1 + 1)));
const dinding = t.sinar[0].terang!.filter(([a, b]) => dekat(a[0], k.u0, 2) && dekat(b[0], k.u0, 2));
cek('dinding yang terkena gambar ditandai di garis dinding', dinding.length === 1);
const lensa = tembakanProyektor(ruang, semua).find(x => x.p.id === 'k0')!.s.asal;
const L = t.ukur.find(u => u.jenis === 'throw');
cek('L = jarak lensa ke dinding (datar)', !!L && L.awalan === 'L = ' && dekat(L.nilai, lensa[0] * 1000, 1), `${L?.nilai} vs ${lensa[0] * 1000}`);
const sisiDinding = t.ukur.filter(u => u.jenis === 'gambar' && u.a[0] === u.b[0]);
cek('rantai ukur di sisi dinding (luar kotak) = tinggi ruang', sisiDinding.length >= 2 && dekat(sisiDinding.reduce((s, u) => s + u.nilai, 0), 2400, 2) && sisiDinding.every(u => u.a[0] - u.geser < k.u0));
const kanannya = t.ukur.filter(u => u.jenis === 'ruang' && !u.tebal);
cek('tinggi lensa & lensa ke plafon di luar kotak kanan', kanannya.length === 2 && kanannya.every(u => u.a[0] - u.geser > k.u1) && kanannya.some(u => dekat(u.nilai, lensa[1] * 1000, 1)));
cek('ukuran ruang (tebal) 2 garis', t.ukur.filter(u => u.jenis === 'ruang' && u.tebal).length === 2);
cek('label 1 nama dengan jumlah unit', t.label.length === 1 && t.label[0].teks === 'Vivitek DH2360Z-ST · 2 unit');
cek('judul cetak = tampak samping dinding', namaArah(t).startsWith('Tampak samping · tembakan ke dinding kiri'));
cek('legenda menjelaskan L & bagian dinding terkena gambar', legendaTampak2D(t, OPSI_2D_PENUH).includes('jarak lempar') && legendaTampak2D(t, OPSI_2D_PENUH).includes('terkena gambar'));

const tk = potongan2D(daftar[2], ruang, semua), kk = tk.ruang[0], dk = tk.sinar[0].terang!.find(([a, b]) => dekat(a[0], b[0], 2) && a[0] > kk.u1 - 5);
cek('tampak dinding kanan: dinding di sisi kanan gambar (searah denah)', !!dk && tk.bentuk.every(b => b.id.startsWith('n')));
cek('dinding kanan: rantai ukur di luar kanan, tinggi lensa di luar kiri, label rata kanan',
  tk.ukur.filter(u => u.jenis === 'gambar' && u.a[0] === u.b[0]).every(u => u.a[0] - u.geser > kk.u1)
  && tk.ukur.filter(u => u.jenis === 'ruang' && !u.tebal).every(u => u.a[0] - u.geser < kk.u0) && tk.label[0]?.rata === 'end');
const beda = [{ ...kiri[0], x: 2.5 }, kiri[1]];
const tA = potongan2D(pKiri, ruang, beda, undefined, 'k0'), tB = potongan2D(pKiri, ruang, beda, undefined, 'k1');
cek('proyektor terpilih jadi acuan ukuran', tA.ukur.find(u => u.jenis === 'throw')!.nilai < tB.ukur.find(u => u.jenis === 'throw')!.nilai - 500);
cek('beda posisi: 2 sinar', tA.sinar.length === 2);

const tanah = { ...dasar, id: 'f', x: 3.5, z: 4.5, rot: 0, tilt: -89 } as Benda;
const pandangLantai = daftarPandang2D(ruang, [tanah]);
if (tembakanProyektor(ruang, [tanah])[0].c.sasaran === 'lantai') {
  const tl = gambar2D(pandangLantai[1], ruang, [tanah]);
  cek('tembakan lantai: tampak "Lantai", sinar tidak keluar ruang', pandangLantai[1].label === 'Lantai'
    && tl.sinar.every(s => s.poligon.every(([u, v]) => v <= tl.ruang[0].v1 + 1 && u >= tl.ruang[0].u0 - 1 && u <= tl.ruang[0].u1 + 1)));
} else cek('proyektor menunduk 89° menembak lantai', false, tembakanProyektor(ruang, [tanah])[0].c.sasaran);

console.log('\n3. Tulisan tidak menumpuk');
const dobel = { ...t, label: [{ id: 'a', p: [0, 0] as [number, number], teks: 'Proyektor A' }, { id: 'b', p: [10, 5] as [number, number], teks: 'Proyektor B' }] };
const svg = isiTampak2D(dobel, 100, false, { ...OPSI_2D_PENUH, label: true });
cek('label yang bertumpuk hanya digambar satu', svg.includes('Proyektor A') && !svg.includes('Proyektor B'));
const u0 = { a: [0, 0] as [number, number], b: [3000, 0] as [number, number], nilai: 3000, geser: 0, jenis: 'dinding' as const };
const tiga = { ...t, label: [], ukur: [u0, { ...u0, nilai: 3001 }, { ...u0, nilai: 3002 }, { ...u0, nilai: 3003 }, { ...u0, nilai: 3004 }, { ...u0, nilai: 3005 }, { ...u0, nilai: 3006 }] };
const teks = isiTampak2D(tiga, 100, false, OPSI_2D_PENUH).match(/3\.00\d mm/g) ?? [];
cek('ukuran sekunder yang tidak muat digeser lalu dilewati', teks.length >= 2 && teks.length < 7, String(teks.length));

console.log('\n4. Cetak ringkas');
const bom = daftarBenda([...semua, { ...kiri[0], id: 'z', throwRatio: 0.48, trMin: 0.48, trMax: 0.48 }]).filter(r => r.kategori === 'Display' || r.item.includes('Vivitek'));
cek('model sama beda TR = 1 baris (5 unit), TR digabung', bom.length === 1 && bom[0].jumlah === 5 && /TR 0,48 \/ 0,5/.test(bom[0].catatan), JSON.stringify(bom.map(r => [r.jumlah, r.catatan])));
const ekspor = readFileSync('app/(portal)/tools-team/_components/desain3d/ekspor/useEkspor.ts', 'utf8');
cek('jadwal kabel & proyektor menggabung baris kembar', /gabungBaris\(kabel\.map/.test(ekspor) && /isi: gabungBaris\(proyektor\.map/.test(ekspor));
cek('cetak memakai denah + tampak samping dinding yang ditembak', /daftarPandang2D\(ruang, benda, tampil2D\)/.test(ekspor) && !/ARAH_TAMPAK/.test(ekspor));
const isiFoto = readFileSync('app/(portal)/tools-team/_components/desain3d/ekspor/isi-foto.ts', 'utf8'), isiCetak = readFileSync('app/(portal)/tools-team/_components/desain3d/ekspor/isi-cetak.ts', 'utf8');
cek('foto 3D cetak: satu kolom besar, dipotong ke isi ruang, label & blending ikut pilihan', /foto\.filter\(x => x\.url\)\.map/.test(ekspor) && /potongLatar\(fotoKanvas\(t\.arah, 2\)\)/.test(ekspor)
  && /tampilBlending: i\.ketSinar/.test(isiFoto) && /lembarSiap\(\)\.then\(tulis\.isi/.test(ekspor));
cek('preset Ringkas: ruang, foto, 2D & daftar perangkat saja', /ruang: true, foto: true, closeup: true, gambar2D: true, perangkat: true, proyektor: false/.test(isiCetak) && /B\.perangkat \?/.test(ekspor) && /proyektor\.length && B\.proyektor/.test(ekspor));

console.log(`\n${gagal ? 'GAGAL' : 'OK'}: ${lulus} lulus, ${gagal} gagal`);
if (gagal) process.exit(1);
