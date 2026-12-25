import { jenisPustaka, type EntriPustaka } from '../lib/pustaka/inti';
import { SARING_KOSONG, saringAktif, saringEntri, urutBerikut, urutkanEntri } from '../lib/pustaka/saring';

let lulus = 0, gagal = 0;
const cek = (nama: string, syarat: boolean) => { if (syarat) { lulus++; console.log(`  ok   ${nama}`); } else { gagal++; console.log(`  GAGAL ${nama}`); } };

const j = jenisPustaka('proyektor')!;
const e = (id: string, nama: string, data: EntriPustaka['data']): EntriPustaka => ({ id, jenis: 'proyektor', nama, data });
const daftar = [
  e('a', 'PT-MZ882', { merek: 'Panasonic', lumen: 8000, throwMin: 1.3, throwMaks: 2.6 }),
  e('b', 'EB-L630U', { merek: 'Epson', lumen: 6200, throwMin: 1.35, throwMaks: 2.2 }),
  e('c', 'DU4871Z', { merek: 'Vivitek', lumen: 6000, throwMin: 0.8, throwMaks: 1.0 }),
  e('d', 'Tanpa data', { merek: 'X' }),
];

console.log('\nPustaka: saring & urut');
cek('tanpa saring = semua', saringEntri(daftar, SARING_KOSONG).length === 4 && !saringAktif(SARING_KOSONG));
cek('lumen ≥ 6200', saringEntri(daftar, { ...SARING_KOSONG, k: 'lumen', min: '6200' }).map(x => x.id).join() === 'a,b');
cek('rentang lumen 6000 - 7000 (koma desimal boleh)', saringEntri(daftar, { ...SARING_KOSONG, k: 'lumen', min: '6000', maks: '7000,0' }).map(x => x.id).join() === 'b,c');
cek('cocok throw ratio 2,4 = hanya lensa yang mencapainya', saringEntri(daftar, { ...SARING_KOSONG, throwPerlu: '2,4' }).map(x => x.id).join() === 'a');
cek('throw ratio tepat di batas ikut', saringEntri(daftar, { ...SARING_KOSONG, throwPerlu: '0.8' }).map(x => x.id).join() === 'c');
cek('urut lumen naik, data kosong di bawah', urutkanEntri(daftar, j, { k: 'lumen', naik: true }).map(x => x.id).join() === 'c,b,a,d');
cek('urut lumen turun, data kosong tetap di bawah', urutkanEntri(daftar, j, { k: 'lumen', naik: false }).map(x => x.id).join() === 'a,b,c,d');
cek('urut nama', urutkanEntri(daftar, j, { k: 'nama', naik: true })[0].id === 'c');
cek('klik kepala: naik → turun → asli', urutBerikut(null, 'lumen')?.naik === true && urutBerikut({ k: 'lumen', naik: true }, 'lumen')?.naik === false && urutBerikut({ k: 'lumen', naik: false }, 'lumen') === null);

console.log(`\n${lulus} lulus, ${gagal} gagal`);
if (gagal) process.exit(1);
