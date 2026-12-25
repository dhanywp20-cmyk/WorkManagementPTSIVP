import { readFileSync } from 'node:fs';
import { catatanSebaran, kelompokGambar, kenaKotak, sebaranGambar, sisiTembak, teksSebaran, titikGambar, type Benda } from '../app/(portal)/tools-team/_components/desain3d/inti';

let lulus = 0, gagal = 0;
const cek = (n: string, s: boolean, ket = '') => { if (s) { lulus++; console.log(`  ok   ${n}`); } else { gagal++; console.log(`  GAGAL ${n}${ket ? ` - ${ket}` : ''}`); } };
const kotak = { x0: 0, p: 9.5, l: 8.7, t: 2.38 };
const dasar = {
  d: 0.29, h: 0.144, w: 0.353, tilt: 0, jenis: 'proyektor', lumen: 3600, trMax: 0.533333, trMin: 0.533333, instalasi: 'ceiling', koefRasio: { '16:10': [0.533333, 0.533333, 0, 0] },
  tanpaTiang: true, throwRatio: 0.533333, geserLensaH: 0, offsetLensa: 0.535, offsetTetap: 0.535, rasioProyektor: '16:10', pasangProyektor: 'plafon', koreksiJarakTele: 0, nama: 'Vivitek DH2360Z-ST + Lensa bawaan',
} as unknown as Benda;
const medan: Benda[] = ([[2.3, 3.37, 180, 1.99], [7, 3.37, 180, 1.99], [6.13, 1.9, 90, 2.03], [6.13, 6.6, 90, 2.03], [7.2, 5.33, 0, 1.99], [2.5, 5.33, 0, 1.99], [3.37, 6.8, 270, 2.03], [3.37, 2.1, 270, 2.03]] as const)
  .map(([x, z, rot, elev], i) => ({ ...dasar, id: `p${i}`, x, z, rot, elev }));

const h = kenaKotak([1, 1, 1], [1, 0, 0], kotak);
cek('sinar datar ke +x kena dinding kanan', h?.sisi === 'kanan' && Math.abs(h.titik[0] - 9.5) < 1e-9);
cek('sinar turun kena lantai', kenaKotak([1, 1, 1], [0, -1, 0], kotak)?.sisi === 'lantai');

const s = sebaranGambar(medan[2], kotak, 40);
const porsi = (x: string) => s.find(y => y.sisi === x)?.porsi ?? 0, u = sisiTembak(medan[2], kotak);
cek('sumbu lensa proyektor rot 90 menembak dinding kanan', u === 'kanan');
cek('Medan: hampir separuh gambar jatuh ke lantai, sisanya dinding kanan + lewat sudut ke dinding depan', Math.abs(porsi('lantai') - 0.45) < 0.03 && Math.abs(porsi('kanan') - 0.43) < 0.03 && Math.abs(porsi('depan') - 0.12) < 0.03, JSON.stringify(s));
const tengah = sebaranGambar({ ...medan[2], z: 4.35 }, kotak, 40);
cek('gambar di tengah dinding: 47,5% tinggi jatuh ke lantai, tidak lewat sudut', Math.abs((tengah.find(x => x.sisi === 'lantai')?.porsi ?? 0) - 0.475) < 0.02 && tengah.length === 2, JSON.stringify(tengah));
cek('porsi dijumlah = 1', Math.abs(s.reduce((a, x) => a + x.porsi, 0) - 1) < 1e-9);
cek('teks sebaran: dinding yang ditembak lebih dulu', /^Dinding kanan 4\d% · Lantai 4\d% · Dinding depan 1\d%$/.test(teksSebaran(s, u)), teksSebaran(s, u));
cek('catatan: jatuh ke lantai & lewat sudut, bukan hilang', /bawah gambar jatuh ke lantai/.test(catatanSebaran(s, u)) && /melewati sudut/.test(catatanSebaran(s, u)) && /bukan hilang/.test(catatanSebaran(s, u)), catatanSebaran(s, u));
cek('gambar utuh di dinding: tanpa catatan', teksSebaran([{ sisi: 'kanan', nama: 'Dinding kanan', porsi: 1 }]) === '' && catatanSebaran([{ sisi: 'kanan', nama: 'Dinding kanan', porsi: 1 }]) === '');
cek('titik gambar semua di dalam ruang', titikGambar(medan[0], kotak).every(t => t[0] >= -1e-6 && t[0] <= 9.5 + 1e-6 && t[1] >= -1e-6 && t[1] <= 2.38 + 1e-6 && t[2] >= -1e-6 && t[2] <= 8.7 + 1e-6));

const g = kelompokGambar(medan, () => ({ k: kotak, i: 0 }), () => null);
cek('Medan: 4 close-up, 2 proyektor per dinding', g.length === 4 && g.every(x => x.anggota.length === 2), g.map(x => `${x.nama}:${x.anggota.length}`).join(', '));
cek('nama close-up = dinding yang ditembak', ['Dinding depan', 'Dinding belakang', 'Dinding kiri', 'Dinding kanan'].every(n => g.some(x => x.nama === n)));
const kanan = g.find(x => x.nama === 'Dinding kanan')!;
cek('kamera close-up menghadap dinding dari dalam ruang, sedikit dari atas', kanan.arah[0] < -0.99 && Math.abs(kanan.arah[2]) < 1e-6 && kanan.arah[1] === 0.35);
cek('bingkai close-up memuat gambar di lantai', kanan.titik.some(t => t[1] < 1e-6 && t[0] < 9.4));
const layar = { ...dasar, id: 'L1', jenis: 'layar', nama: 'Layar 120"' } as Benda;
cek('proyektor ke layar dikelompokkan per layar', kelompokGambar(medan.slice(0, 2), () => ({ k: kotak, i: 0 }), () => layar).map(x => x.nama).join() === 'Layar 120"');

const D = 'app/(portal)/tools-team/_components/desain3d';
const ekspor = readFileSync(`${D}/ekspor/useEkspor.ts`, 'utf8'), isi = readFileSync(`${D}/ekspor/isi-cetak.ts`, 'utf8'), info = readFileSync(`${D}/panel/info/InfoProyektor.tsx`, 'utf8');
cek('lembar cetak: satu bagian per foto (halaman 1 tidak kosong)', /foto\.filter\(x => x\.url\)\.map\(x => \(\{ judul: `Tampilan desain · \$\{x\.judul\}`/.test(ekspor));
cek('lembar cetak: close-up per dinding memakai kamera fotoKanvas(g)', /closeup\.map\(g => \(\{ judul: `Close-up · \$\{g\.nama\}`/.test(ekspor) && /fotoKanvas\(g, 2\)/.test(ekspor));
cek('close-up ikut Ringkas', /ruang: true, foto: true, closeup: true/.test(isi));
cek('panel proyektor menampilkan pembagian gambar', /blokSebaran\(k\)/.test(info) && /Gambar terbagi:/.test(info));

console.log(`\n${gagal ? 'GAGAL' : 'OK'}: ${lulus} lulus, ${gagal} gagal`);
if (gagal) process.exit(1);
