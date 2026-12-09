import { hapusPandangan, MAKS_PANDANGAN, namaPandanganBaru, pandanganSah, perbaruiPandangan, tambahPandangan } from '../app/(portal)/tools-team/_components/desain3d/inti/pandangan';
import type { Pandangan } from '../app/(portal)/tools-team/_components/desain3d/inti/tipe';

let lulus = 0, gagal = 0;
const cek = (nama: string, syarat: boolean) => { if (syarat) { lulus++; console.log(`  ok   ${nama}`); } else { gagal++; console.log(`  GAGAL ${nama}`); } };

console.log('\nDesain 3D: pandangan tersimpan (seperti Scenes SketchUp)');
let d: Pandangan[] = [];
d = tambahPandangan(d, { id: 'a', pos: [1.23456, 2, 3], target: [0, 1, 0] });
cek('nama otomatis & posisi dibulatkan mm', d[0].nama === 'Pandangan 1' && d[0].pos[0] === 1.235);
d = tambahPandangan(d, { id: 'b', nama: '  Dari   pintu  ', pos: [5, 1.6, 8], target: [5, 1.2, 0] });
cek('nama dirapikan', d[1].nama === 'Dari pintu');
cek('nama berikut tidak bentrok', namaPandanganBaru([{ ...d[0], nama: 'Pandangan 2' }]) === 'Pandangan 3');
d = perbaruiPandangan(d, 'b', [6, 1.7, 9], [6, 1, 0]);
cek('perbarui hanya mengganti sudut, nama tetap', d[1].nama === 'Dari pintu' && d[1].pos[0] === 6 && d[0].pos[0] === 1.235);
cek('hapus', hapusPandangan(d, 'a').map(p => p.id).join() === 'b');
let penuh: Pandangan[] = [];
for (let i = 0; i < MAKS_PANDANGAN + 3; i++) penuh = tambahPandangan(penuh, { id: `p${i}`, pos: [i, 1, 1], target: [0, 0, 0] });
cek(`maksimal ${MAKS_PANDANGAN}`, penuh.length === MAKS_PANDANGAN);
const kotor = [d[0], { id: 'x', nama: 'rusak', pos: [1, 2], target: [0, 0, 0] }, { id: 'y', pos: [1, 2, 3], target: [0, 0, 0] }, null, { id: 'z', nama: 5, pos: [Infinity, 0, 0], target: [0, 0, 0] }];
cek('berkas dibuka: data rusak dibuang, nama kosong diganti', pandanganSah(kotor).map(p => `${p.id}:${p.nama}`).join() === 'a:Pandangan 1,y:Pandangan');
cek('bukan larik = kosong', pandanganSah(undefined).length === 0 && pandanganSah({}).length === 0);

console.log(`\n${lulus} lulus, ${gagal} gagal`);
if (gagal) process.exit(1);
